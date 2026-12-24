import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { getSafeRedirectPath } from "@/lib/auth";

export const GOOGLE_OAUTH_STATE_COOKIE = "hc_google_oauth_state";

export async function GET(request: NextRequest) {
  const from = request.nextUrl.searchParams.get("from") === "register" ? "register" : "login";
  const redirectTo = getSafeRedirectPath(request.nextUrl.searchParams.get("redirect"));

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() ||
    `${request.nextUrl.origin}/api/auth/google/callback`;

  if (!clientId || !clientSecret) {
    const fallbackUrl = new URL(`/${from}`, request.url);
    if (redirectTo) {
      fallbackUrl.searchParams.set("redirect", redirectTo);
    }
    fallbackUrl.searchParams.set(
      "oauthError",
      "Google Sign-In is not configured yet. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local.",
    );
    return NextResponse.redirect(fallbackUrl);
  }

  const state = randomBytes(24).toString("hex");
  const cookiePayload = JSON.stringify({
    state,
    redirect: redirectTo,
    from,
  });

  const cookieStore = await cookies();
  cookieStore.set(GOOGLE_OAUTH_STATE_COOKIE, cookiePayload, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  });

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("prompt", "select_account");

  return NextResponse.redirect(googleAuthUrl);
}
