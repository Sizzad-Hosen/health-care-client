import { NextRequest, NextResponse } from "next/server";
import {
  getRequiredRolesForApi,
  verifyAdmin,
  verifyDoctor,
  verifyJwtToken,
  verifyPatient,
  verifyRole,
  verifySuperAdmin,
} from "@/lib/server/jwt";

const ACCESS_TOKEN_COOKIE = "hc_access_token";
const REFRESH_TOKEN_COOKIE = "hc_refresh_token";
const PUBLIC_PAYMENT_CALLBACKS = ["/payment/success", "/payment/fail", "/payment/cancel"];

function redirectToLogin(request: NextRequest) {
  const intendedPath = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", intendedPath);
  return NextResponse.redirect(loginUrl);
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value ?? null;
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value ?? null;

  // 1. Private API Proxy Protection (/api/backend/*)
  if (pathname.startsWith("/api/backend/")) {
    if (!accessToken && !refreshToken) {
      return NextResponse.json(
        { message: "Unauthorized: valid JWT token is required." },
        { status: 401 },
      );
    }

    if (accessToken) {
      const verification = await verifyJwtToken(accessToken);

      if (!verification.valid) {
        // If expired and a refresh token cookie exists, allow the BFF route handler
        // to rotate the token first and then enforce JWT + role checks.
        if (!verification.expired || !refreshToken) {
          return NextResponse.json(
            { message: `Unauthorized: ${verification.reason}` },
            { status: 401 },
          );
        }
        return NextResponse.next();
      }

      const backendRoutePath = pathname.replace(/^\/api\/backend/, "");
      const allowedRoles = getRequiredRolesForApi(backendRoutePath, request.method);
      const roleCheck = verifyRole(verification.claims, allowedRoles);

      if (!roleCheck.allowed) {
        return NextResponse.json(
          { message: roleCheck.message },
          { status: roleCheck.status },
        );
      }
    }

    return NextResponse.next();
  }

  // 2. Public SSLCommerz return pages remain reachable after external gateway redirect
  if (PUBLIC_PAYMENT_CALLBACKS.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    return NextResponse.next();
  }

  // 3. Private Frontend Routes (/dashboard/*, /payment/[appointmentId])
  if (!accessToken && !refreshToken) {
    return redirectToLogin(request);
  }

  if (accessToken) {
    const verification = await verifyJwtToken(accessToken);

    if (!verification.valid) {
      if (!verification.expired || !refreshToken) {
        return redirectToLogin(request);
      }
      return NextResponse.next();
    }

    const { claims } = verification;

    if (pathname.startsWith("/dashboard/admin/admins")) {
      if (!verifySuperAdmin(claims).allowed) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    } else if (pathname.startsWith("/dashboard/admin")) {
      if (!verifyAdmin(claims).allowed) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    } else if (pathname.startsWith("/dashboard/doctor")) {
      if (!verifyDoctor(claims).allowed) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    } else if (pathname.startsWith("/dashboard/patient") || pathname.startsWith("/payment/")) {
      if (!verifyPatient(claims).allowed) {
        return NextResponse.redirect(new URL("/unauthorized", request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/payment/:path*", "/api/backend/:path*"],
};
