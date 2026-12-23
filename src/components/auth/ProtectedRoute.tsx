"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { buildAuthHref } from "@/lib/auth";
import { RootState } from "@/redux/store";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isInitialized } = useSelector(
    (state: RootState) => state.auth,
  );

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      const search = typeof window !== "undefined" ? window.location.search : "";
      router.replace(buildAuthHref("/login", `${pathname}${search}`));
    }
  }, [isAuthenticated, isInitialized, pathname, router]);

  if (!isInitialized || !isAuthenticated) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen items-center justify-center gap-2 bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400"
      >
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        Loading secure area...
      </div>
    );
  }

  return children;
}
