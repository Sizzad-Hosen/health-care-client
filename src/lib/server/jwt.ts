import { UserRole } from "@/types/auth";

export type VerifiedJwtClaims = {
  userId?: string;
  email?: string;
  role: UserRole;
  exp?: number;
  iat?: number;
};

type JwtHeader = {
  alg?: string;
  typ?: string;
};

const VALID_ROLES: readonly UserRole[] = ["patient", "doctor", "admin", "super_admin"];

const HMAC_HASH_BY_ALG: Record<string, "SHA-256" | "SHA-384" | "SHA-512"> = {
  HS256: "SHA-256",
  HS384: "SHA-384",
  HS512: "SHA-512",
};

function decodeBase64UrlBytes(input: string): Uint8Array | null {
  try {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function decodeBase64UrlJson<T>(input: string): T | null {
  const bytes = decodeBase64UrlBytes(input);
  if (!bytes) return null;
  try {
    const text = new TextDecoder().decode(bytes);
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export function normalizeJwtRole(rawRole: unknown): UserRole | null {
  if (typeof rawRole !== "string") return null;
  const lowered = rawRole.trim().toLowerCase() as UserRole;
  return VALID_ROLES.includes(lowered) ? lowered : null;
}

/**
 * Verifies a JWT's structure, expiration (`exp`), role claim, and—when a shared
 * `JWT_ACCESS_SECRET` / `JWT_SECRET` is configured—its cryptographic HMAC signature.
 */
export async function verifyJwtToken(
  token: string | null | undefined,
  secret = process.env.JWT_ACCESS_SECRET ?? process.env.JWT_SECRET,
): Promise<
  | { valid: true; claims: VerifiedJwtClaims }
  | { valid: false; expired: boolean; reason: string }
> {
  if (!token || typeof token !== "string") {
    return { valid: false, expired: false, reason: "Missing authentication token." };
  }

  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    return { valid: false, expired: false, reason: "Malformed JWT token." };
  }

  const [headerPart, payloadPart, signaturePart] = parts;
  const header = decodeBase64UrlJson<JwtHeader>(headerPart);
  const payload = decodeBase64UrlJson<Record<string, unknown>>(payloadPart);

  if (!header || !payload) {
    return { valid: false, expired: false, reason: "Invalid JWT encoding." };
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (typeof payload.exp === "number" && payload.exp <= nowSeconds) {
    return { valid: false, expired: true, reason: "JWT token has expired." };
  }

  if (secret && secret.trim().length > 0) {
    const hashName = header.alg ? HMAC_HASH_BY_ALG[header.alg] : undefined;
    const signatureBytes = decodeBase64UrlBytes(signaturePart);

    if (!hashName || !signatureBytes) {
      return { valid: false, expired: false, reason: "Unsupported JWT signature algorithm." };
    }

    const encoder = new TextEncoder();
    const key = await globalThis.crypto.subtle.importKey(
      "raw",
      encoder.encode(secret.trim()),
      { name: "HMAC", hash: hashName },
      false,
      ["verify"],
    );

    const isSignatureValid = await globalThis.crypto.subtle.verify(
      "HMAC",
      key,
      signatureBytes as BufferSource,
      encoder.encode(`${headerPart}.${payloadPart}`),
    );

    if (!isSignatureValid) {
      return { valid: false, expired: false, reason: "Invalid JWT signature." };
    }
  }

  const role = normalizeJwtRole(payload.role);
  if (!role) {
    return { valid: false, expired: false, reason: "JWT is missing a valid user role." };
  }

  return {
    valid: true,
    claims: {
      userId:
        typeof payload.userId === "string"
          ? payload.userId
          : typeof payload.id === "string"
            ? payload.id
            : typeof payload.sub === "string"
              ? payload.sub
              : undefined,
      email: typeof payload.email === "string" ? payload.email : undefined,
      role,
      exp: typeof payload.exp === "number" ? payload.exp : undefined,
      iat: typeof payload.iat === "number" ? payload.iat : undefined,
    },
  };
}

export function verifyRole(
  claims: VerifiedJwtClaims,
  allowedRoles: readonly UserRole[],
): { allowed: true } | { allowed: false; status: 403; message: string } {
  if (allowedRoles.includes(claims.role)) {
    return { allowed: true };
  }

  return {
    allowed: false,
    status: 403,
    message: `Forbidden: role '${claims.role}' cannot access this resource.`,
  };
}

export function verifyAdmin(claims: VerifiedJwtClaims) {
  return verifyRole(claims, ["admin", "super_admin"]);
}

export function verifySuperAdmin(claims: VerifiedJwtClaims) {
  return verifyRole(claims, ["super_admin"]);
}

export function verifyDoctor(claims: VerifiedJwtClaims) {
  return verifyRole(claims, ["doctor"]);
}

export function verifyPatient(claims: VerifiedJwtClaims) {
  return verifyRole(claims, ["patient"]);
}

const ALL_AUTHENTICATED_ROLES: readonly UserRole[] = [
  "patient",
  "doctor",
  "admin",
  "super_admin",
];

/**
 * Role policy table for every private `/api/v1/*` backend route proxied through Next.js.
 * Blocks authenticated users from calling endpoints outside their role (403 Forbidden).
 */
export function getRequiredRolesForApi(
  routePath: string,
  method: string,
): readonly UserRole[] {
  const upperMethod = method.toUpperCase();

  // Super-admin management endpoints
  if (routePath === "/api/v1/user/create-admin" || routePath.startsWith("/api/v1/admin")) {
    return ["super_admin"];
  }

  // Current user profile is accessible to all signed-in roles
  if (routePath === "/api/v1/user/me") {
    return ALL_AUTHENTICATED_ROLES;
  }

  // User directory & status/role management (Admin / Super Admin)
  if (routePath === "/api/v1/user" || routePath.startsWith("/api/v1/user/")) {
    return ["admin", "super_admin"];
  }

  // Patient management directory (Admin / Super Admin)
  if (routePath === "/api/v1/patient" || routePath.startsWith("/api/v1/patient/")) {
    return ["admin", "super_admin"];
  }

  // Doctor management mutations require Admin / Super Admin; GET allowed for authenticated views
  if (routePath === "/api/v1/doctor" || routePath.startsWith("/api/v1/doctor/")) {
    return upperMethod === "GET" ? ALL_AUTHENTICATED_ROLES : ["admin", "super_admin"];
  }

  // Specialties mutations require Admin / Super Admin
  if (routePath === "/api/v1/specalties" || routePath.startsWith("/api/v1/specalties/")) {
    return upperMethod === "GET" ? ALL_AUTHENTICATED_ROLES : ["admin", "super_admin"];
  }

  // Master schedules: Doctors & Admins can list slots; only Admins create/edit/delete master slots
  if (routePath === "/api/v1/schedules" || routePath.startsWith("/api/v1/schedules/")) {
    return upperMethod === "GET"
      ? ["doctor", "admin", "super_admin"]
      : ["admin", "super_admin"];
  }

  // Doctor schedules: Doctors manage their own assigned slots; any authenticated user may query slots
  if (
    routePath === "/api/v1/doctorSchedules/my-schedule" ||
    (routePath.startsWith("/api/v1/doctorSchedules") && upperMethod !== "GET")
  ) {
    return ["doctor"];
  }

  // Appointments
  if (routePath === "/api/v1/appointments/my-appointment") {
    return ["patient", "doctor"];
  }
  if (routePath.startsWith("/api/v1/appointments/status/")) {
    return ["doctor", "admin", "super_admin"];
  }
  if (routePath === "/api/v1/appointments") {
    return upperMethod === "POST" ? ["patient"] : ["admin", "super_admin"];
  }

  // Prescriptions
  if (routePath === "/api/v1/prescriptions/my-prescription") {
    return ["patient"];
  }
  if (routePath === "/api/v1/prescriptions" || routePath.startsWith("/api/v1/prescriptions/")) {
    return upperMethod === "POST" ? ["doctor"] : ["admin", "super_admin"];
  }

  // Payments & reviews
  if (routePath.startsWith("/api/v1/payments")) {
    return upperMethod === "GET" && routePath === "/api/v1/payments"
      ? ["admin", "super_admin"]
      : ["patient"];
  }
  if (routePath.startsWith("/api/v1/reviews") && upperMethod !== "GET") {
    return ["patient"];
  }

  return ALL_AUTHENTICATED_ROLES;
}
