"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  FileText,
  KeyRound,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  UserCog,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/toast";
import {
  buildAuthHref,
  getUserInitials,
  roleDashboardPath,
  roleLabels,
} from "@/lib/auth";
import { publicNavItems } from "@/lib/public-data";
import { useLogoutUserMutation } from "@/redux/features/auth/authApi";
import { logout } from "@/redux/features/auth/authSlice";
import { AppDispatch, RootState } from "@/redux/store";
import { AuthUser } from "@/types/auth";
import { DarkModeToggle } from "./DarkModeToggle";

function useLogout() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const { toast } = useToast();
  const [logoutUser, { isLoading }] = useLogoutUserMutation();

  const handleLogout = async () => {
    await logoutUser().unwrap().catch(() => undefined);
    dispatch(logout());
    toast({
      title: "Signed out",
      description: "You have been logged out securely.",
      variant: "success",
    });
    router.replace("/");
    router.refresh();
  };

  return { handleLogout, isLoggingOut: isLoading };
}

function getRoleLinks(user: AuthUser) {
  const dashboard = roleDashboardPath[user.role];
  const links = [{ href: dashboard, label: "Dashboard", icon: LayoutDashboard }];

  if (user.role === "patient") {
    links.push(
      { href: "/dashboard/patient/appointments", label: "My appointments", icon: CalendarDays },
      { href: "/dashboard/patient/prescriptions", label: "My prescriptions", icon: FileText },
    );
  } else if (user.role === "doctor") {
    links.push(
      { href: "/dashboard/doctor/appointments", label: "Appointments", icon: CalendarDays },
      { href: "/dashboard/doctor/schedules", label: "My schedules", icon: FileText },
    );
  }

  links.push(
    { href: "/dashboard/profile", label: "My profile", icon: UserCog },
    { href: "/dashboard/change-password", label: "Change password", icon: KeyRound },
  );

  return links;
}

function UserAvatar({ user, className }: { user: AuthUser; className?: string }) {
  return (
    <Avatar className={className}>
      {user.profilePhoto ? <AvatarImage src={user.profilePhoto} alt={user.name} /> : null}
      <AvatarFallback className="bg-emerald-600 text-xs font-semibold text-white">
        {getUserInitials(user.name)}
      </AvatarFallback>
    </Avatar>
  );
}

export function PublicHeaderActions() {
  const pathname = usePathname();
  const { user, isAuthenticated, isInitialized } = useSelector(
    (state: RootState) => state.auth,
  );
  const { handleLogout, isLoggingOut } = useLogout();
  const [mobileOpen, setMobileOpen] = useState(false);

  const loginHref = buildAuthHref("/login", pathname === "/" ? null : pathname);
  const registerHref = buildAuthHref("/register", pathname === "/" ? null : pathname);
  const isLoggedIn = isInitialized && isAuthenticated && Boolean(user);

  return (
    <>
      <div className="flex items-center gap-2">
        <DarkModeToggle />

        {!isInitialized ? (
          <div
            aria-hidden="true"
            className="h-9 w-24 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800"
          />
        ) : isLoggedIn && user ? (
          <div className="flex items-center gap-1">
            {/* Avatar click opens the user's dashboard directly */}
            <Link
              href={roleDashboardPath[user.role]}
              aria-label={`Open ${roleLabels[user.role]} dashboard for ${user.name}`}
              className="group flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 transition-all hover:border-emerald-400 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-emerald-500"
            >
              <UserAvatar user={user} className="h-8 w-8" />
              <span className="hidden min-w-0 text-left leading-tight sm:block">
                <span className="block max-w-[120px] truncate text-sm font-semibold text-slate-900 dark:text-white">
                  {user.name}
                </span>
                <span className="block text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  {roleLabels[user.role]}
                </span>
              </span>
            </Link>

            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Open account menu"
                className="hidden h-9 w-9 items-center justify-center rounded-full text-slate-500 outline-none transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-emerald-500 lg:inline-flex dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-64 rounded-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <div className="flex items-center gap-3 px-2 py-2.5">
                  <UserAvatar user={user} className="h-10 w-10" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user.email}
                    </p>
                  </div>
                </div>
                <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
                {getRoleLinks(user).map((item) => {
                  const Icon = item.icon;
                  return (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link
                        href={item.href}
                        className="flex cursor-pointer items-center gap-2 rounded-lg dark:focus:bg-slate-800"
                      >
                        <Icon className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                        {item.label}
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
                <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
                <DropdownMenuItem
                  disabled={isLoggingOut}
                  onSelect={() => void handleLogout()}
                  className="cursor-pointer rounded-lg text-red-600 focus:bg-red-50 dark:text-red-400 dark:focus:bg-red-950/50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  {isLoggingOut ? "Signing out..." : "Sign out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <>
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href={loginHref}>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Login
              </Link>
            </Button>
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href={registerHref}>
                Join now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </>
        )}

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="public-mobile-menu"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </Button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen ? (
        <div
          id="public-mobile-menu"
          className="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-lg lg:hidden dark:border-slate-800 dark:bg-slate-950"
        >
          <nav aria-label="Mobile navigation" className="mx-auto max-w-7xl space-y-1 px-4 py-4 sm:px-6">
            {publicNavItems.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                      : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              {isLoggedIn && user ? (
                <div className="space-y-1">
                  {getRoleLinks(user).map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Icon className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        {item.label}
                      </Link>
                    );
                  })}
                  <button
                    type="button"
                    disabled={isLoggingOut}
                    onClick={() => {
                      setMobileOpen(false);
                      void handleLogout();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    {isLoggingOut ? "Signing out..." : "Sign out"}
                  </button>
                </div>
              ) : isInitialized ? (
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="outline" onClick={() => setMobileOpen(false)}>
                    <Link href={loginHref}>Login</Link>
                  </Button>
                  <Button asChild onClick={() => setMobileOpen(false)}>
                    <Link href={registerHref}>Join now</Link>
                  </Button>
                </div>
              ) : null}
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}
