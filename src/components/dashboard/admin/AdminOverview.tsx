"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  Clock,
  CreditCard,
  FileText,
  HeartPulse,
  RefreshCw,
  Shield,
  Stethoscope,
  UserCog,
  UsersRound,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusDistribution } from "@/components/dashboard/StatusDistribution";
import { formatSchedule, statusClass } from "@/components/dashboard/doctor/utils";
import {
  useGetAdminMetaQuery,
  useGetAppointmentsQuery,
} from "@/redux/features/adminDashboard/adminDashboardApi";

const managementLinks = [
  {
    href: "/dashboard/admin/users",
    label: "User Management",
    detail: "Accounts & status",
    icon: UserCog,
  },
  {
    href: "/dashboard/admin/doctors",
    label: "Doctors",
    detail: "Profiles & fees",
    icon: Stethoscope,
  },
  {
    href: "/dashboard/admin/patients",
    label: "Patients",
    detail: "Patient directory",
    icon: UsersRound,
  },
  {
    href: "/dashboard/admin/specialties",
    label: "Specialties",
    detail: "Medical fields",
    icon: HeartPulse,
  },
  {
    href: "/dashboard/admin/schedules",
    label: "Schedules",
    detail: "Time slots",
    icon: Clock,
  },
  {
    href: "/dashboard/admin/prescriptions",
    label: "Prescriptions",
    detail: "Issued records",
    icon: FileText,
  },
];

function formatMonthLabel(monthValue: string) {
  const date = new Date(monthValue);
  if (Number.isNaN(date.getTime())) {
    return monthValue.slice(0, 7);
  }
  return new Intl.DateTimeFormat("en", { month: "short", year: "2-digit" }).format(date);
}

export function AdminOverview() {
  const { data, isLoading, isError, refetch } = useGetAdminMetaQuery();
  const { data: appointmentsData, isLoading: appointmentsLoading } =
    useGetAppointmentsQuery({ page: 1, limit: 5 });

  const meta = data?.data;
  const recentAppointments = appointmentsData?.data ?? [];
  const barData = meta?.barChartData ?? [];
  const maxBarCount = Math.max(1, ...barData.map((item) => item.count));

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <Card className="rounded-2xl border-red-200 bg-red-50 dark:border-red-900/60 dark:bg-red-950/40">
        <CardContent className="flex flex-col gap-4 p-6 text-red-900 sm:flex-row sm:items-center sm:justify-between dark:text-red-200">
          <div>
            <p className="font-semibold">Could not load admin overview</p>
            <p className="mt-1 text-sm opacity-85">
              Please retry after checking your connection or session.
            </p>
          </div>
          <Button type="button" variant="outline" className="rounded-xl" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Primary KPIs */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Doctors"
          value={String(meta?.doctorCount ?? 0)}
          helper="Verified specialist profiles"
          icon={Stethoscope}
          tone="emerald"
        />
        <StatCard
          title="Patients"
          value={String(meta?.patientCount ?? 0)}
          helper="Registered patient accounts"
          icon={UsersRound}
          tone="sky"
        />
        <StatCard
          title="Appointments"
          value={String(meta?.appointmentCount ?? 0)}
          helper="Total platform bookings"
          icon={CalendarCheck}
          tone="violet"
        />
        <StatCard
          title="Revenue"
          value={`BDT ${meta?.totalRevenue?._sum?.amount ?? 0}`}
          helper="Total paid consultation volume"
          icon={Wallet}
          tone="amber"
        />
      </div>

      {/* Secondary Operational Strip */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Completed Payments
              </p>
              <p className="text-xl font-semibold tabular-nums text-slate-950 dark:text-white">
                {meta?.paymentCount ?? 0}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/appointments"
            className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            View appointments
          </Link>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Platform Administrators
              </p>
              <p className="text-xl font-semibold tabular-nums text-slate-950 dark:text-white">
                {meta?.adminCount ?? 0}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/users"
            className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Manage users
          </Link>
        </div>
      </div>

      {/* Analytics Row */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between gap-2 pb-4">
            <div>
              <CardTitle className="flex items-center gap-2 text-lg font-semibold text-slate-950 dark:text-white">
                <BarChart3 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Monthly appointment activity
              </CardTitle>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Appointment volume across recent months
              </p>
            </div>
          </CardHeader>
          <CardContent>
            {barData.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Monthly chart data will appear as appointments are created.
              </div>
            ) : (
              <div className="flex h-52 items-end gap-3 rounded-xl bg-slate-50/80 p-4 dark:bg-slate-800/40">
                {barData.map((bar) => {
                  const heightPct = Math.max(
                    8,
                    Math.round((bar.count / maxBarCount) * 100),
                  );
                  return (
                    <div
                      key={bar.month}
                      className="group flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                        {bar.count}
                      </span>
                      <div className="flex h-32 w-full items-end justify-center">
                        <div
                          style={{ height: `${heightPct}%` }}
                          className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-emerald-600 to-teal-400 transition-all duration-300 group-hover:from-emerald-500 group-hover:to-teal-300"
                        />
                      </div>
                      <span className="truncate text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {formatMonthLabel(bar.month)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-semibold text-slate-950 dark:text-white">
              Platform appointment status
            </CardTitle>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Distribution across all consultations
            </p>
          </CardHeader>
          <CardContent>
            <StatusDistribution
              items={meta?.pieCharData}
              emptyMessage="No appointment distribution data yet."
            />
          </CardContent>
        </Card>
      </div>

      {/* Recent Appointments + Management Shortcuts */}
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
            <div>
              <CardTitle className="text-lg font-semibold text-slate-950 dark:text-white">
                Recent appointments
              </CardTitle>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Latest bookings across the platform
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="rounded-xl">
              <Link href="/dashboard/admin/appointments">
                View all
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {appointmentsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                  />
                ))}
              </div>
            ) : recentAppointments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                No appointments recorded yet.
              </div>
            ) : (
              <div className="space-y-3">
                {recentAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950 dark:text-white">
                        {appointment.patient?.name ?? "Patient"}{" "}
                        <span className="font-normal text-slate-500 dark:text-slate-400">
                          with
                        </span>{" "}
                        {appointment.doctor?.name ?? "Doctor"}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {formatSchedule(appointment.schedule)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={statusClass(appointment.status)}>
                        {appointment.status ?? "SCHEDULED"}
                      </Badge>
                      <Badge className={statusClass(appointment.paymentStatus)}>
                        {appointment.paymentStatus ?? "UNPAID"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="pb-4">
            <CardTitle className="text-lg font-semibold text-slate-950 dark:text-white">
              Quick management
            </CardTitle>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Jump directly to clinic administration modules
            </p>
          </CardHeader>
          <CardContent className="grid gap-2.5 sm:grid-cols-2">
            {managementLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-all hover:border-emerald-400 hover:bg-emerald-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-emerald-700 dark:hover:bg-emerald-950/40"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-950 dark:text-emerald-300">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-slate-950 dark:text-white">
                      {item.label}
                    </span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                      {item.detail}
                    </span>
                  </span>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
