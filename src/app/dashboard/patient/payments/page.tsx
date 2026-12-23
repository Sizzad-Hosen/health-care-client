"use client";

import { RoleGuard } from "@/components/auth/RoleGuard";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { PatientPayments } from "@/components/dashboard/patient/PatientPayments";
import { Badge } from "@/components/ui/badge";

export default function PatientPaymentsPage() {
  return (
    <RoleGuard allowedRole="patient">
      <DashboardLayout role="patient">
        <div className="mb-6">
          <Badge variant="secondary">Payments</Badge>
          <h2 className="mt-3 text-2xl font-semibold text-slate-950 dark:text-white">
            Payment history
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            View all consultation fees paid under each doctor, payment methods, transaction IDs, and pending settlements.
          </p>
        </div>
        <PatientPayments />
      </DashboardLayout>
    </RoleGuard>
  );
}
