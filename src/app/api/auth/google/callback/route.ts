import { createHmac } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getSafeRedirectPath, resolvePostAuthPath, toAuthUser } from "@/lib/auth";
import {
  ACCESS_TOKEN_COOKIE,
  BackendApiError,
  backendRequest,
  REFRESH_TOKEN_COOKIE,
} from "@/lib/server/backend";
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  resolveGoogleOAuthConfig,
  verifySignedOAuthState,
} from "@/lib/server/google-oauth";

export const dynamic = "force-dynamic";

type GoogleTokenResponse = {
  access_token?: string;
  id_token?: string;
  error?: string;
  error_description?: string;
};

type GoogleUserInfo = {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
};

type BackendTokens = {
  accessToken: string;
  refreshToken?: string;
};

function buildErrorRedirect(
  origin: string,
  from: "login" | "register",
  redirectTo: string | null,
  message: string,
) {
  const url = new URL(`/${from}`, origin);
  if (redirectTo) {
    url.searchParams.set("redirect", redirectTo);
  }
  url.searchParams.set("oauthError", message);
  const response = NextResponse.redirect(url, { status: 302 });
  response.cookies.delete(GOOGLE_OAUTH_STATE_COOKIE);
  return response;
}

function deriveGoogleBridgePassword(sub: string, email: string, secret: string) {
  const digest = createHmac("sha256", secret)
    .update(`careflow-google-oauth:${sub}:${email.toLowerCase()}`)
    .digest("base64url");
  return `Gf!9${digest.slice(0, 28)}`;
}

async function exchangeWithBackend(
  userInfo: Required<Pick<GoogleUserInfo, "sub" | "email">> & GoogleUserInfo,
  googleTokens: GoogleTokenResponse,
  bridgeSecret: string,
): Promise<BackendTokens> {
  const displayName =
    userInfo.name?.trim() || userInfo.email.split("@")[0] || "Patient";

  // 1. Prefer native backend `/api/v1/auth/google` endpoint when available.
  try {
    const native = await backendRequest<BackendTokens>("/api/v1/auth/google", {
      method: "POST",
      body: JSON.stringify({
        idToken: googleTokens.id_token,
        accessToken: googleTokens.access_token,
        email: userInfo.email,
        name: displayName,
        profilePhoto: userInfo.picture,
        providerId: userInfo.sub,
      }),
    });

    if (native.data?.accessToken) {
      return native.data;
    }
  } catch (error) {
    if (!(error instanceof BackendApiError) || error.status !== 404) {
      throw error;
    }
  }

  // 2. BFF bridge fallback when the Express backend does not expose `/api/v1/auth/google`
  const derivedPassword = deriveGoogleBridgePassword(
    userInfo.sub,
    userInfo.email,
    bridgeSecret,
  );

  try {
    const existingLogin = await backendRequest<BackendTokens>("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: userInfo.email,
        password: derivedPassword,
      }),
    });

    if (existingLogin.data?.accessToken) {
      return existingLogin.data;
    }
  } catch (loginError) {
    if (
      !(loginError instanceof BackendApiError) ||
      ![400, 401, 404].includes(loginError.status)
    ) {
      throw loginError;
    }
  }

  try {
    const formData = new FormData();
    formData.append(
      "data",
      JSON.stringify({
        password: derivedPassword,
        patient: {
          name: displayName,
          email: userInfo.email,
          contactNumber: "+8801000000000",
          address: "Google Verified Account",
        },
      }),
    );

    await backendRequest("/api/v1/user/create-patient", {
      method: "POST",
      body: formData,
    });
  } catch (createError) {
    if (
      createError instanceof BackendApiError &&
      [400, 409].includes(createError.status)
    ) {
      throw new BackendApiError(
        "An account with this email already exists with a password. Please sign in with your email and password.",
        409,
      );
    }
    throw createError;
  }

  const createdLogin = await backendRequest<BackendTokens>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: userInfo.email,
      password: derivedPassword,
    }),
  });

  if (!createdLogin.data?.accessToken) {
    throw new BackendApiError("Google login did not return an access token.", 502);
  }

  return createdLogin.data;
}

export async function GET(request: NextRequest) {
  const {
    origin,
    isSecure,
    clientId,
    clientSecret,
    redirectUri: fallbackRedirectUri,
    stateSecret,
  } = resolveGoogleOAuthConfig(request);

  if (!clientId || !clientSecret) {
    return buildErrorRedirect(
      origin,
      "login",
      null,
      "Google OAuth credentials are missing in deployment environment variables.",
    );
  }

  const cookieNonce = request.cookies.get(GOOGLE_OAUTH_STATE_COOKIE)?.value ?? null;
  const returnedState = request.nextUrl.searchParams.get("state");
  const verifiedState = verifySignedOAuthState(
    returnedState,
    stateSecret,
    cookieNonce,
  );

  const from = verifiedState?.from === "register" ? "register" : "login";
  const redirectTo = getSafeRedirectPath(verifiedState?.redirect);

  const googleError = request.nextUrl.searchParams.get("error");
  if (googleError) {
    return buildErrorRedirect(
      origin,
      from,
      redirectTo,
      googleError === "access_denied"
        ? "Google sign-in was cancelled."
        : `Google authentication error: ${googleError}`,
    );
  }

  const code = request.nextUrl.searchParams.get("code");
  if (!code || !verifiedState) {
    return buildErrorRedirect(
      origin,
      from,
      redirectTo,
      "Invalid or expired Google sign-in session. Please try again.",
    );
  }

  const activeRedirectUri = verifiedState.redirectUri.endsWith(
    "/api/auth/google/callback",
  )
    ? verifiedState.redirectUri
    : fallbackRedirectUri;

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: activeRedirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });

    const tokenJson = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenRes.ok || !tokenJson.access_token) {
      return buildErrorRedirect(
        origin,
        from,
        redirectTo,
        tokenJson.error_description ||
          "Failed to exchange Google authorization code. Check Authorized Redirect URIs in Google Cloud Console.",
      );
    }

    const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      cache: "no-store",
    });

    const userInfo = (await userRes.json()) as GoogleUserInfo;
    if (!userRes.ok || !userInfo.sub || !userInfo.email || !userInfo.email_verified) {
      return buildErrorRedirect(
        origin,
        from,
        redirectTo,
        "Your Google account email could not be verified.",
      );
    }

    const backendTokens = await exchangeWithBackend(
      {
        ...userInfo,
        sub: userInfo.sub,
        email: userInfo.email,
      },
      tokenJson,
      stateSecret,
    );

    const profile = await backendRequest<Record<string, unknown>>("/api/v1/user/me", {
      headers: {
        Authorization: `Bearer ${backendTokens.accessToken}`,
      },
    });
    const user = toAuthUser(profile.data ?? {});
    const destination = resolvePostAuthPath(user.role, redirectTo);

    // Attach auth cookies directly onto the NextResponse.redirect instance so
    // serverless/edge adapters never drop Set-Cookie headers on 302 redirects.
    const response = NextResponse.redirect(new URL(destination, origin), {
      status: 302,
    });

    response.cookies.delete(GOOGLE_OAUTH_STATE_COOKIE);
    response.cookies.set(ACCESS_TOKEN_COOKIE, backendTokens.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecure,
      path: "/",
      maxAge: 60 * 60,
    });

    if (backendTokens.refreshToken) {
      response.cookies.set(REFRESH_TOKEN_COOKIE, backendTokens.refreshToken, {
        httpOnly: true,
        sameSite: "lax",
        secure: isSecure,
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return response;
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to complete Google sign-in right now.";
    return buildErrorRedirect(origin, from, redirectTo, message);
  }
}
