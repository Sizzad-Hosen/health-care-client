"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  CalendarDays,
  CheckSquare,
  CreditCard,
  FileText,
  HeartPulse,
  Home,
  KeyRound,
  LayoutDashboard,
  Shield,
  ShieldCheck,
  Stethoscope,
  UserCog,
  UserRound,
  UsersRound,
} from "lucide-react";
import { roleDashboardPath, roleLabels } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { UserRole } from "@/types/auth";

const patientItems = [
  {
    href: "/dashboard/patient/appointments",
    label: "Appointments",
    icon: CalendarDays,
  },
  {
    href: "/dashboard/patient/prescriptions",
    label: "Prescriptions",
    icon: FileText,
  },
  {
    href: "/dashboard/patient/payments",
    label: "Payment History",
    icon: CreditCard,
  },
];

const doctorItems = [
  {
    href: "/dashboard/doctor/appointments",
    label: "Appointments",
    icon: CalendarDays,
  },
  {
    href: "/dashboard/doctor/schedules",
    label: "Schedules",
    icon: CheckSquare,
  },
];

const adminItems = [
  { href: "/dashboard/admin/users", label: "User Management", icon: UserCog },
  { href: "/dashboard/admin/doctors", label: "Doctors", icon: Stethoscope },
  { href: "/dashboard/admin/patients", label: "Patients", icon: UsersRound },
  { href: "/dashboard/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/dashboard/admin/specialties", label: "Specialties", icon: HeartPulse },
  { href: "/dashboard/admin/schedules", label: "Schedules", icon: CheckSquare },
  { href: "/dashboard/admin/prescriptions", label: "Prescriptions", icon: FileText },
];

const superAdminItems = [
  ...adminItems,
  { href: "/dashboard/admin/admins", label: "Admin Management", icon: Shield },
];

const roleItems: Record<UserRole, typeof patientItems> = {
  patient: patientItems,
  doctor: doctorItems,
  admin: adminItems,
  super_admin: superAdminItems,
};

export function Sidebar({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const dashboardHome = roleDashboardPath[role];
  const workspaceLinks = roleItems[role] ?? [];

  const isActive = (href: string) => {
    if (href === dashboardHome) {
      return pathname === href || pathname === "/dashboard";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside
      aria-label="Dashboard navigation"
      className="hidden min-h-screen w-72 shrink-0 flex-col justify-between border-r border-slate-200/90 bg-white px-4 py-5 lg:flex dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <Link
          href="/"
          className="mb-8 flex items-center gap-3 rounded-xl px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 text-white shadow-sm shadow-emerald-600/25">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="font-semibold text-slate-950 dark:text-white">CareFlow</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {roleLabels[role]} portal
            </p>
          </div>
        </Link>

        <nav className="space-y-1">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Navigation
          </p>
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Public home
          </Link>
          <Link
            href={dashboardHome}
            aria-current={isActive(dashboardHome) ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive(dashboardHome)
                ? "bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
            )}
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>

          <p className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {roleLabels[role]} Workspace
          </p>
          {workspaceLinks.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200"
                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}

          <p className="px-3 pb-1 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Account &amp; Tools
          </p>
          <Link
            href="/dashboard/tasks"
            aria-current={isActive("/dashboard/tasks") ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive("/dashboard/tasks")
                ? "bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
            )}
          >
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
            Tasks
          </Link>
          <Link
            href="/dashboard/profile"
            aria-current={isActive("/dashboard/profile") ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive("/dashboard/profile")
                ? "bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
            )}
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
            My profile
          </Link>
          <Link
            href="/dashboard/change-password"
            aria-current={isActive("/dashboard/change-password") ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive("/dashboard/change-password")
                ? "bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200"
                : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white",
            )}
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Change password
          </Link>
        </nav>
      </div>

      <div className="mt-8 rounded-2xl border border-emerald-200/70 bg-emerald-50/70 p-4 text-xs leading-5 text-emerald-950 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-100">
        <div className="mb-2 flex items-center gap-2 font-semibold text-emerald-800 dark:text-emerald-300">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Protected workspace
        </div>
        Role-scoped sessions keep your clinical records, schedules, and permissions isolated.
      </div>
    </aside>
  );
}
