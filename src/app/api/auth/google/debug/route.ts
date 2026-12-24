import { NextRequest, NextResponse } from "next/server";
import { resolveGoogleOAuthConfig } from "@/lib/server/google-oauth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const {
    origin,
    clientId,
    clientSecret,
    redirectUri,
    ignoredInvalidRedirectUri,
  } = resolveGoogleOAuthConfig(request);

  return NextResponse.json({
    configured: Boolean(clientId && clientSecret),
    clientIdPreview: clientId ? `${clientId.slice(0, 12)}...apps.googleusercontent.com` : null,
    activeRedirectUri: redirectUri,
    ignoredMisconfiguredEnvRedirectUri: ignoredInvalidRedirectUri,
    googleCloudConsoleRequiredSettings: {
      authorizedJavaScriptOrigin: origin,
      authorizedRedirectUri: redirectUri,
    },
    note: "Copy `authorizedRedirectUri` above and add it under Google Cloud Console -> APIs & Services -> Credentials -> OAuth 2.0 Client ID -> Authorized redirect URIs.",
  });
}
