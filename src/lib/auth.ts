import { AuthUser, UserProfile, UserRole } from "@/types/auth";

export const roleDashboardPath: Record<UserRole, string> = {
  admin: "/dashboard/admin",
  super_admin: "/dashboard/admin",
  doctor: "/dashboard/doctor",
  patient: "/dashboard/patient",
};

export const roleLabels: Record<UserRole, string> = {
  admin: "Admin",
  super_admin: "Super Admin",
  doctor: "Doctor",
  patient: "Patient",
};

const AUTH_PAGES = ["/login", "/register", "/forgot-password", "/reset-password"];

/**
 * Validates a post-auth redirect target. Only same-origin relative paths are
 * allowed (prevents open-redirects) and auth pages are rejected to avoid loops.
 */
export function getSafeRedirectPath(value?: string | null): string | null {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();

  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return null;
  }

  const pathname = trimmed.split(/[?#]/)[0];
  if (AUTH_PAGES.some((page) => pathname === page || pathname.startsWith(`${page}/`))) {
    return null;
  }

  return trimmed;
}

/**
 * Decides where a user lands after login/registration. Returns the requested
 * page when it is safe and allowed for the role; otherwise the role dashboard.
 */
export function resolvePostAuthPath(role: UserRole, redirectTo?: string | null): string {
  const safe = getSafeRedirectPath(redirectTo);
  const dashboard = roleDashboardPath[role];

  if (!safe) return dashboard;

  const pathname = safe.split(/[?#]/)[0];
  if (pathname.startsWith("/dashboard")) {
    const sharedDashboardPages = ["/dashboard", "/dashboard/profile", "/dashboard/change-password"];
    const allowed =
      sharedDashboardPages.includes(pathname) || pathname.startsWith(dashboard);
    return allowed ? safe : dashboard;
  }

  return safe;
}

/** Builds `/login?redirect=...` (or `/register?...`) for the given return path. */
export function buildAuthHref(base: "/login" | "/register", redirectTo?: string | null) {
  const safe = getSafeRedirectPath(redirectTo);
  return safe ? `${base}?redirect=${encodeURIComponent(safe)}` : base;
}

export function getUserInitials(name?: string | null) {
  return (name ?? "User")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function toAuthUser(profile: Partial<AuthUser> & Record<string, unknown>): AuthUser {
  const role = String(profile.role ?? "patient").toLowerCase() as UserRole;
  const email = String(profile.email ?? "");

  return {
    id: String(profile.id ?? email),
    name: String(profile.name ?? email.split("@")[0] ?? "User"),
    email,
    role,
    profilePhoto:
      typeof profile.profilePhoto === "string" && profile.profilePhoto
        ? profile.profilePhoto
        : undefined,
  };
}

export function toUserProfile(profile: Record<string, unknown>): UserProfile {
  const user = toAuthUser(profile);

  return {
    ...user,
    contactNumber: profile.contactNumber ? String(profile.contactNumber) : undefined,
    address: profile.address ? String(profile.address) : undefined,
    profilePhoto: profile.profilePhoto ? String(profile.profilePhoto) : undefined,
    registrationNumber: profile.registrationNumber
      ? String(profile.registrationNumber)
      : undefined,
    experience:
      typeof profile.experience === "number" ? profile.experience : undefined,
    gender:
      profile.gender === "MALE" || profile.gender === "FEMALE"
        ? profile.gender
        : undefined,
    appointmentFee:
      typeof profile.appointmentFee === "number"
        ? profile.appointmentFee
        : undefined,
    qualification: profile.qualification ? String(profile.qualification) : undefined,
    currentWorkingPlace: profile.currentWorkingPlace
      ? String(profile.currentWorkingPlace)
      : undefined,
    designation: profile.designation ? String(profile.designation) : undefined,
  };
}
