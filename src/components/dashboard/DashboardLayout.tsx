"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { cn } from "@/lib/utils";
import { RootState } from "@/redux/store";
import { UserRole } from "@/types/auth";

const mobilePatientLinks = [
  { href: "/", label: "Home" },
  { href: "/dashboard/patient", label: "Dashboard" },
  { href: "/dashboard/patient/appointments", label: "Appointments" },
  { href: "/dashboard/patient/prescriptions", label: "Prescriptions" },
  { href: "/dashboard/profile", label: "Profile" },
];

const mobileDoctorLinks = [
  { href: "/", label: "Home" },
  { href: "/dashboard/doctor", label: "Dashboard" },
  { href: "/dashboard/doctor/appointments", label: "Appointments" },
  { href: "/dashboard/doctor/schedules", label: "Schedules" },
  { href: "/dashboard/profile", label: "Profile" },
];

const mobileAdminLinks = [
  { href: "/", label: "Home" },
  { href: "/dashboard/admin", label: "Dashboard" },
  { href: "/dashboard/admin/users", label: "Users" },
  { href: "/dashboard/admin/doctors", label: "Doctors" },
  { href: "/dashboard/admin/patients", label: "Patients" },
  { href: "/dashboard/admin/appointments", label: "Appointments" },
  { href: "/dashboard/admin/specialties", label: "Specialties" },
  { href: "/dashboard/admin/schedules", label: "Schedules" },
  { href: "/dashboard/admin/prescriptions", label: "Prescriptions" },
];

const mobileSuperAdminLinks = [
  ...mobileAdminLinks,
  { href: "/dashboard/admin/admins", label: "Admins" },
];

export function DashboardLayout({
  children,
  role,
}: {
  children: React.ReactNode;
  role: UserRole;
}) {
  const pathname = usePathname();
  const actualRole = useSelector((state: RootState) => state.auth.user?.role);
  const effectiveRole = actualRole ?? role;

  const mobileLinks =
    effectiveRole === "patient"
      ? mobilePatientLinks
      : effectiveRole === "doctor"
        ? mobileDoctorLinks
        : effectiveRole === "super_admin"
          ? mobileSuperAdminLinks
          : mobileAdminLinks;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50 text-slate-950 lg:flex dark:bg-slate-950 dark:text-slate-50">
        <Sidebar role={effectiveRole} />
        <div className="min-w-0 flex-1">
          <Topbar />
          <nav
            aria-label="Mobile dashboard navigation"
            className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-white px-4 py-3 lg:hidden dark:border-slate-800 dark:bg-slate-900"
          >
            {mobileLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "shrink-0 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-emerald-50 font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-200"
                      : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <main className="mx-auto max-w-7xl p-4 md:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
