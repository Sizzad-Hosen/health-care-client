"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { resolvePostAuthPath } from "@/lib/auth";
import { RootState } from "@/redux/store";

export function AuthPageGuard({
  children,
  redirectTo,
}: {
  children: React.ReactNode;
  redirectTo?: string | null;
}) {
  const router = useRouter();
  const { user, isAuthenticated, isInitialized } = useSelector(
    (state: RootState) => state.auth,
  );

  useEffect(() => {
    if (isInitialized && isAuthenticated && user) {
      router.replace(resolvePostAuthPath(user.role, redirectTo));
    }
  }, [isAuthenticated, isInitialized, redirectTo, router, user]);

  if (!isInitialized || isAuthenticated) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen items-center justify-center gap-2 bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400"
      >
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        {isAuthenticated ? "Redirecting..." : "Loading..."}
      </div>
    );
  }

  return children;
}
