"use client";

import Link from "next/link";
import { CalendarDays, Stethoscope } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { AdminOverview } from "@/components/dashboard/admin/AdminOverview";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function AdminDashboardPage() {
  return (
    <RoleGuard allowedRole={["admin", "super_admin"]}>
      <DashboardLayout role="admin">
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-slate-900 via-slate-900 to-emerald-950 p-6 text-white shadow-sm sm:flex-row sm:items-center dark:border-emerald-900/50">
          <div>
            <Badge className="border border-emerald-400/30 bg-emerald-500/15 text-emerald-200">
              Admin workspace
            </Badge>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Platform operations overview
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Monitor clinic metrics, manage doctors and patients, and oversee appointments.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button
              asChild
              size="sm"
              className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-500"
            >
              <Link href="/dashboard/admin/doctors">
                <Stethoscope className="h-4 w-4" aria-hidden="true" />
                Manage doctors
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-xl border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/dashboard/admin/schedules">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                Schedules
              </Link>
            </Button>
          </div>
        </div>

        <AdminOverview />
      </DashboardLayout>
    </RoleGuard>
  );
}
