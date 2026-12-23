"use client";

import Link from "next/link";
import { CalendarPlus, Search } from "lucide-react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PatientOverview } from "@/components/dashboard/patient/PatientOverview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function PatientDashboardPage() {
  return (
    <RoleGuard allowedRole="patient">
      <DashboardLayout role="patient">
        <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200/70 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 p-6 text-white shadow-sm sm:flex-row sm:items-center dark:border-emerald-900/50">
          <div>
            <Badge className="border border-emerald-400/30 bg-emerald-500/15 text-emerald-200">
              Patient workspace
            </Badge>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Personal care overview
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Track your upcoming consultations, prescriptions, payments, and care reviews.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Button
              asChild
              size="sm"
              className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-500"
            >
              <Link href="/doctors">
                <Search className="h-4 w-4" aria-hidden="true" />
                Find a doctor
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="rounded-xl border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <Link href="/dashboard/patient/appointments">
                <CalendarPlus className="h-4 w-4" aria-hidden="true" />
                My appointments
              </Link>
            </Button>
          </div>
        </div>

        <PatientOverview />
      </DashboardLayout>
    </RoleGuard>
  );
}
