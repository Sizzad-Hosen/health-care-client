"use client";

import Link from "next/link";
import { ChevronDown, ExternalLink, KeyRound, UserCog } from "lucide-react";
import { useSelector } from "react-redux";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { LogoutButton } from "@/components/dashboard/LogoutButton";
import { DarkModeToggle } from "@/components/public/DarkModeToggle";
import { getUserInitials, roleLabels } from "@/lib/auth";
import { RootState } from "@/redux/store";

export function Topbar() {
  const user = useSelector((state: RootState) => state.auth.user);
  const initials = getUserInitials(user?.name);

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/90 px-4 py-3 backdrop-blur-md md:px-6 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            CareFlow Workspace
          </p>
          <h1 className="truncate text-lg font-semibold text-slate-950 dark:text-white">
            Welcome back, {user?.name ?? "User"}
          </h1>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden rounded-xl text-slate-600 hover:text-emerald-700 md:inline-flex dark:text-slate-300 dark:hover:text-emerald-300"
          >
            <Link href={user?.role === "patient" ? "/doctors" : "/"}>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              {user?.role === "patient" ? "Find doctors" : "Public site"}
            </Link>
          </Button>

          <DarkModeToggle />

          {user ? (
            <Badge className="hidden rounded-full bg-emerald-50 text-emerald-800 hover:bg-emerald-100 sm:inline-flex dark:bg-emerald-950 dark:text-emerald-200">
              {roleLabels[user.role]}
            </Badge>
          ) : null}

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Open account menu"
              className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 text-left outline-none transition-colors hover:border-emerald-400 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-emerald-500"
            >
              <Avatar className="h-8 w-8">
                {user?.profilePhoto ? (
                  <AvatarImage src={user.profilePhoto} alt={user.name} />
                ) : null}
                <AvatarFallback className="bg-emerald-600 text-xs font-semibold text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <ChevronDown className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-60 rounded-xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <DropdownMenuItem className="flex-col items-start gap-0.5 focus:bg-transparent">
                <span className="font-semibold">{user?.name}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {user?.email}
                </span>
              </DropdownMenuItem>
              <Separator className="my-1 dark:bg-slate-800" />
              <DropdownMenuItem asChild>
                <Link
                  href="/dashboard/profile"
                  className="flex cursor-pointer items-center gap-2 rounded-lg dark:focus:bg-slate-800"
                >
                  <UserCog className="h-4 w-4" aria-hidden="true" />
                  My profile
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link
                  href="/dashboard/change-password"
                  className="flex cursor-pointer items-center gap-2 rounded-lg dark:focus:bg-slate-800"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  Change password
                </Link>
              </DropdownMenuItem>
              <Separator className="my-1 dark:bg-slate-800" />
              <div className="p-1">
                <LogoutButton className="w-full justify-start border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/50" />
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
