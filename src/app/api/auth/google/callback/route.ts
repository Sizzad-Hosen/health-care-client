import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getSafeRedirectPath, resolvePostAuthPath, toAuthUser } from "@/lib/auth";
import {
  BackendApiError,
  backendRequest,
  setAuthCookies,
} from "@/lib/server/backend";
import { GOOGLE_OAUTH_STATE_COOKIE } from "../route";

type StoredOAuthState = {
  state?: string;
  redirect?: string | null;
  from?: "login" | "register";
};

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
  request: NextRequest,
  from: "login" | "register",
  redirectTo: string | null,
  message: string,
) {
  const url = new URL(`/${from}`, request.url);
  if (redirectTo) {
    url.searchParams.set("redirect", redirectTo);
  }
  url.searchParams.set("oauthError", message);
  return NextResponse.redirect(url);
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
  const displayName = userInfo.name?.trim() || userInfo.email.split("@")[0] || "Patient";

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

  // 2. BFF bridge fallback when the Express backend does not expose `/api/v1/auth/google`:
  //    authenticates (or auto-provisions a patient account) so Express issues a real JWT.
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

  // Provision patient account in Express, then issue standard JWT via `/api/v1/auth/login`.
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
    if (createError instanceof BackendApiError && [400, 409].includes(createError.status)) {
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
  const cookieStore = await cookies();
  const rawStateCookie = cookieStore.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;
  cookieStore.delete(GOOGLE_OAUTH_STATE_COOKIE);

  let parsedState: StoredOAuthState = {};
  if (rawStateCookie) {
    try {
      parsedState = JSON.parse(rawStateCookie) as StoredOAuthState;
    } catch {
      parsedState = {};
    }
  }

  const from = parsedState.from === "register" ? "register" : "login";
  const redirectTo = getSafeRedirectPath(parsedState.redirect);

  const googleError = request.nextUrl.searchParams.get("error");
  if (googleError) {
    return buildErrorRedirect(
      request,
      from,
      redirectTo,
      googleError === "access_denied"
        ? "Google sign-in was cancelled."
        : "Google authentication failed. Please try again.",
    );
  }

  const code = request.nextUrl.searchParams.get("code");
  const returnedState = request.nextUrl.searchParams.get("state");

  if (!code || !returnedState || !parsedState.state || returnedState !== parsedState.state) {
    return buildErrorRedirect(
      request,
      from,
      redirectTo,
      "Invalid or expired Google sign-in session. Please try again.",
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() ||
    `${request.nextUrl.origin}/api/auth/google/callback`;
  const bridgeSecret =
    process.env.GOOGLE_AUTH_BRIDGE_SECRET?.trim() || clientSecret || "";

  if (!clientId || !clientSecret) {
    return buildErrorRedirect(
      request,
      from,
      redirectTo,
      "Google OAuth credentials are missing on the server.",
    );
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
      cache: "no-store",
    });

    const tokenJson = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenRes.ok || !tokenJson.access_token) {
      return buildErrorRedirect(
        request,
        from,
        redirectTo,
        tokenJson.error_description || "Failed to exchange Google authorization code.",
      );
    }

    const userRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      cache: "no-store",
    });

    const userInfo = (await userRes.json()) as GoogleUserInfo;
    if (!userRes.ok || !userInfo.sub || !userInfo.email || !userInfo.email_verified) {
      return buildErrorRedirect(
        request,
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
      bridgeSecret,
    );

    await setAuthCookies({
      accessToken: backendTokens.accessToken,
      refreshToken: backendTokens.refreshToken,
    });

    const profile = await backendRequest<Record<string, unknown>>("/api/v1/user/me", {
      headers: {
        Authorization: `Bearer ${backendTokens.accessToken}`,
      },
    });
    const user = toAuthUser(profile.data ?? {});
    const destination = resolvePostAuthPath(user.role, redirectTo);

    return NextResponse.redirect(new URL(destination, request.url));
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to complete Google sign-in right now.";
    return buildErrorRedirect(request, from, redirectTo, message);
  }
}
