"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { buildAuthHref, roleDashboardPath } from "@/lib/auth";
import { RootState } from "@/redux/store";
import { UserRole } from "@/types/auth";

export function RoleGuard({
  allowedRole,
  children,
}: {
  allowedRole: UserRole | UserRole[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isInitialized, isAuthenticated } = useSelector(
    (state: RootState) => state.auth,
  );

  useEffect(() => {
    if (!isInitialized) {
      return;
    }

    if (!isAuthenticated) {
      const search = typeof window !== "undefined" ? window.location.search : "";
      router.replace(buildAuthHref("/login", `${pathname}${search}`));
      return;
    }

    const allowedRoles = Array.isArray(allowedRole) ? allowedRole : [allowedRole];

    if (user && !allowedRoles.includes(user.role)) {
      router.replace("/unauthorized");
    }
  }, [allowedRole, isAuthenticated, isInitialized, pathname, router, user]);

  const allowedRoles = Array.isArray(allowedRole) ? allowedRole : [allowedRole];

  if (!isInitialized || !isAuthenticated || !user || !allowedRoles.includes(user.role)) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen items-center justify-center gap-2 bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400"
      >
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Checking access...
      </div>
    );
  }

  return children;
}

export function DashboardRedirect() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isInitialized, isAuthenticated } = useSelector(
    (state: RootState) => state.auth,
  );

  useEffect(() => {
    if (!isInitialized) {
      return;
    }

    if (!isAuthenticated || !user) {
      const search = typeof window !== "undefined" ? window.location.search : "";
      router.replace(buildAuthHref("/login", `${pathname}${search}`));
      return;
    }

    router.replace(roleDashboardPath[user.role]);
  }, [isAuthenticated, isInitialized, pathname, router, user]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center gap-2 bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400"
    >
      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      Opening dashboard...
    </div>
  );
}
