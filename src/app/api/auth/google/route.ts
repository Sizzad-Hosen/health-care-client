import { NextRequest, NextResponse } from "next/server";
import { getSafeRedirectPath } from "@/lib/auth";
import {
  createSignedOAuthState,
  GOOGLE_OAUTH_STATE_COOKIE,
  resolveGoogleOAuthConfig,
} from "@/lib/server/google-oauth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const from =
    request.nextUrl.searchParams.get("from") === "register" ? "register" : "login";
  const redirectTo = getSafeRedirectPath(request.nextUrl.searchParams.get("redirect"));

  const {
    origin,
    isSecure,
    clientId,
    clientSecret,
    redirectUri,
    stateSecret,
  } = resolveGoogleOAuthConfig(request);

  if (!clientId || !clientSecret) {
    const fallbackUrl = new URL(`/${from}`, origin);
    if (redirectTo) {
      fallbackUrl.searchParams.set("redirect", redirectTo);
    }
    fallbackUrl.searchParams.set(
      "oauthError",
      "Google Sign-In is not configured on this deployment. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your environment variables.",
    );
    return NextResponse.redirect(fallbackUrl, { status: 302 });
  }

  const { stateToken, nonce } = createSignedOAuthState(
    {
      from,
      redirect: redirectTo,
      redirectUri,
    },
    stateSecret,
  );

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", stateToken);
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleAuthUrl, { status: 302 });
  response.cookies.set(GOOGLE_OAUTH_STATE_COOKIE, nonce, {
    httpOnly: true,
    sameSite: "lax",
    secure: isSecure,
    path: "/",
    maxAge: 60 * 10,
  });

  return response;
}
