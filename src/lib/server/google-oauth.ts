import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { NextRequest } from "next/server";

export const GOOGLE_OAUTH_STATE_COOKIE = "hc_google_oauth_state";
const STATE_TTL_SECONDS = 60 * 10;

export type OAuthStatePayload = {
  nonce: string;
  exp: number;
  from: "login" | "register";
  redirect: string | null;
  redirectUri: string;
};

function isLocalHostname(value: string): boolean {
  return /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?$/i.test(value.trim());
}

function isSameFrontendCallback(urlValue: string, currentOrigin: string): boolean {
  try {
    const parsed = new URL(urlValue);
    return (
      parsed.origin.toLowerCase() === currentOrigin.toLowerCase() &&
      parsed.pathname === "/api/auth/google/callback"
    );
  } catch {
    return false;
  }
}

/**
 * Resolves the true browser-facing origin behind reverse proxies / serverless
 * platforms (Vercel, Render, Railway, Cloudflare, Nginx) as well as localhost.
 */
export function getPublicOrigin(request: NextRequest): {
  origin: string;
  isLocal: boolean;
  isSecure: boolean;
} {
  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const hostHeader = forwardedHost || request.headers.get("host")?.trim();
  const host = hostHeader || request.nextUrl.host;
  const isLocal = isLocalHostname(host);

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();

  const protocol =
    forwardedProto === "https" || forwardedProto === "http"
      ? forwardedProto
      : isLocal
        ? request.nextUrl.protocol.replace(":", "") || "http"
        : "https";

  return {
    origin: `${protocol}://${host}`,
    isLocal,
    isSecure: protocol === "https",
  };
}

export function resolveGoogleOAuthConfig(request: NextRequest) {
  const { origin, isLocal, isSecure } = getPublicOrigin(request);

  const clientId =
    process.env.GOOGLE_CLIENT_ID?.trim() ||
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() ||
    "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() || "";
  const configuredRedirect = process.env.GOOGLE_REDIRECT_URI?.trim() || "";
  const defaultRedirectUri = `${origin}/api/auth/google/callback`;

  // The OAuth callback route lives on THIS Next.js frontend (`/api/auth/google/callback`)
  // so it can set httpOnly session cookies on the frontend domain. Ignore any
  // GOOGLE_REDIRECT_URI that mistakenly points at the Express backend (`/api/v1/...`),
  // localhost in production, or a different host.
  const useConfiguredRedirect =
    Boolean(configuredRedirect) &&
    isSameFrontendCallback(configuredRedirect, origin);

  const redirectUri = useConfiguredRedirect
    ? configuredRedirect
    : defaultRedirectUri;
  const ignoredInvalidRedirectUri =
    Boolean(configuredRedirect) && !useConfiguredRedirect
      ? configuredRedirect
      : null;

  const stateSecret =
    process.env.GOOGLE_AUTH_BRIDGE_SECRET?.trim() ||
    clientSecret ||
    process.env.JWT_ACCESS_SECRET?.trim() ||
    "";

  return {
    origin,
    isLocal,
    isSecure,
    clientId,
    clientSecret,
    redirectUri,
    ignoredInvalidRedirectUri,
    stateSecret,
  };
}

function signData(encodedPayload: string, secret: string): string {
  return createHmac("sha256", secret).update(encodedPayload).digest("base64url");
}

export function createSignedOAuthState(
  input: Omit<OAuthStatePayload, "nonce" | "exp">,
  secret: string,
): { stateToken: string; nonce: string } {
  const nonce = randomBytes(18).toString("hex");
  const payload: OAuthStatePayload = {
    ...input,
    nonce,
    exp: Math.floor(Date.now() / 1000) + STATE_TTL_SECONDS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signature = signData(encodedPayload, secret);

  return {
    stateToken: `${encodedPayload}.${signature}`,
    nonce,
  };
}

export function verifySignedOAuthState(
  stateToken: string | null | undefined,
  secret: string,
  cookieNonce?: string | null,
): OAuthStatePayload | null {
  if (!stateToken || !secret) return null;

  const parts = stateToken.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  const expectedSig = signData(encodedPayload, secret);

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as OAuthStatePayload;

    if (
      !decoded ||
      typeof decoded.exp !== "number" ||
      decoded.exp <= Math.floor(Date.now() / 1000) ||
      typeof decoded.nonce !== "string" ||
      typeof decoded.redirectUri !== "string"
    ) {
      return null;
    }

    // When the browser sent back the state cookie, enforce strict nonce binding.
    if (cookieNonce && cookieNonce !== decoded.nonce) {
      return null;
    }

    return decoded;
  } catch {
    return null;
  }
}
