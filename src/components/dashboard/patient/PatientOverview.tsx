"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  CreditCard,
  FileText,
  MessageSquare,
  Receipt,
  RefreshCw,
  Search,
  UserCog,
  Wallet,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusDistribution } from "@/components/dashboard/StatusDistribution";
import {
  formatAppointmentSchedule,
  formatDateTime,
  statusClass,
} from "@/components/dashboard/patient/utils";
import {
  formatBdt,
  resolvePaymentMethod,
} from "@/components/dashboard/patient/PatientPayments";
import { getUserInitials } from "@/lib/auth";
import {
  useGetMyAppointmentsQuery,
  useGetMyPaymentsQuery,
  useGetPatientMetaQuery,
} from "@/redux/features/patientDashboard/patientDashboardApi";
import { useGetMyPrescriptionsQuery } from "@/redux/features/prescription/prescriptionApi";

export function PatientOverview() {
  const { data, isLoading } = useGetPatientMetaQuery();
  const {
    data: appointmentsData,
    isLoading: appointmentsLoading,
    isError: appointmentsError,
    refetch: refetchAppointments,
  } = useGetMyAppointmentsQuery({ page: 1, limit: 6 });
  const { data: prescriptionsData, isLoading: prescriptionsLoading } =
    useGetMyPrescriptionsQuery({ page: 1, limit: 10 });
  const { data: paymentsData, isLoading: paymentsLoading } =
    useGetMyPaymentsQuery({ page: 1, limit: 5 });

  const meta = data?.data;
  const recentAppointments = appointmentsData?.data ?? [];
  const recentPrescriptions = prescriptionsData?.data ?? [];
  const recentPayments = paymentsData?.data ?? [];
  const totalPaidAmount = paymentsData?.meta?.totalPaidAmount ?? 0;
  const paidPaymentCount = paymentsData?.meta?.paidCount ?? 0;

  const appointmentCount = Math.max(
    meta?.appointmentCount ?? 0,
    appointmentsData?.meta?.total ?? recentAppointments.length,
  );
  const prescriptionCount = Math.max(
    meta?.prescriptionCount ?? 0,
    prescriptionsData?.meta?.total ?? recentPrescriptions.length,
  );
  const reviewCount = Math.max(
    meta?.reviewCount ?? 0,
    recentAppointments.filter((appointment) => Boolean(appointment.review)).length,
  );

  const statusDistribution =
    meta?.formattedAppointmentStatusDistribution?.length
      ? meta.formattedAppointmentStatusDistribution
      : Object.entries(
          recentAppointments.reduce<Record<string, number>>((acc, item) => {
            const key = item.status ?? "SCHEDULED";
            acc[key] = (acc[key] ?? 0) + 1;
            return acc;
          }, {}),
        ).map(([status, count]) => ({ status, count }));

  if (isLoading && appointmentsLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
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

  return (
    <div className="space-y-6">
      {/* KPI Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Appointments"
          value={String(appointmentCount)}
          helper="Total scheduled & completed visits"
          icon={CalendarCheck}
          tone="emerald"
        />
        <StatCard
          title="Prescriptions"
          value={String(prescriptionCount)}
          helper="Issued digital prescriptions"
          icon={FileText}
          tone="sky"
        />
        <StatCard
          title="Reviews"
          value={String(reviewCount)}
          helper="Shared consultation feedback"
          icon={MessageSquare}
          tone="violet"
        />
        <StatCard
          title="Total Paid"
          value={formatBdt(totalPaidAmount)}
          helper={`${paidPaymentCount} verified payment${paidPaymentCount === 1 ? "" : "s"}`}
          icon={Wallet}
          tone="amber"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        {/* Recent Appointments */}
        <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
            <div>
              <CardTitle className="text-lg font-semibold text-slate-950 dark:text-white">
                My appointments
              </CardTitle>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Your doctor bookings, schedule times, and payment status
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="rounded-xl">
              <Link href="/dashboard/patient/appointments">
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
            ) : appointmentsError ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <p>Unable to load appointments right now.</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3 rounded-xl"
                  onClick={() => refetchAppointments()}
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  Retry
                </Button>
              </div>
            ) : recentAppointments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                <p className="font-semibold text-slate-950 dark:text-white">
                  No appointments yet
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Find a verified specialist and reserve your first visit.
                </p>
                <Button
                  asChild
                  size="sm"
                  className="mt-4 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                >
                  <Link href="/doctors">
                    <Search className="h-4 w-4" aria-hidden="true" />
                    Browse doctors
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition-colors hover:border-emerald-200 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-emerald-800"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar className="h-10 w-10 shrink-0">
                        {appointment.doctor?.profilePhoto ? (
                          <AvatarImage
                            src={appointment.doctor.profilePhoto}
                            alt={appointment.doctor.name}
                          />
                        ) : null}
                        <AvatarFallback className="bg-emerald-100 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          {getUserInitials(appointment.doctor?.name ?? "DR")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-950 dark:text-white">
                          {appointment.doctor?.name ?? "Doctor unavailable"}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          {formatAppointmentSchedule(appointment)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={statusClass(appointment.status)}>
                        {appointment.status ?? "SCHEDULED"}
                      </Badge>
                      <Badge className={statusClass(appointment.paymentStatus)}>
                        {appointment.paymentStatus ?? "PENDING"}
                      </Badge>
                      {appointment.paymentStatus === "PENDING" &&
                      appointment.status !== "CANCELED" ? (
                        <Button
                          asChild
                          size="sm"
                          className="h-7 rounded-lg bg-emerald-600 px-2.5 text-xs text-white hover:bg-emerald-700"
                        >
                          <Link href={`/payment/${appointment.id}`}>
                            <CreditCard className="h-3 w-3" aria-hidden="true" />
                            Pay
                          </Link>
                        </Button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution & Quick Actions */}
        <div className="space-y-6">
          <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-slate-950 dark:text-white">
                Appointment breakdown
              </CardTitle>
            </CardHeader>
            <CardContent>
              <StatusDistribution items={statusDistribution} />
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
              <CardTitle className="text-lg font-semibold text-slate-950 dark:text-white">
                Recent prescriptions
              </CardTitle>
              <Link
                href="/dashboard/patient/prescriptions"
                className="text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
              >
                See all
              </Link>
            </CardHeader>
            <CardContent>
              {prescriptionsLoading ? (
                <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              ) : recentPrescriptions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                  No prescriptions issued yet.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {recentPrescriptions.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40"
                    >
                      <p className="text-sm font-semibold text-slate-950 dark:text-white">
                        {item.doctor?.name ?? "Physician"}
                      </p>
                      <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                        {item.instructions}
                      </p>
                      <p className="mt-1.5 text-[11px] text-slate-400">
                        {formatDateTime(item.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <Button asChild variant="outline" size="sm" className="rounded-xl">
                  <Link href="/doctors">
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    Book visit
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm" className="rounded-xl">
                  <Link href="/dashboard/profile">
                    <UserCog className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit profile
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Patient Payment History Under Each Doctor */}
      <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <CardHeader className="flex flex-row items-center justify-between gap-4 pb-4">
          <div>
            <CardTitle className="text-lg font-semibold text-slate-950 dark:text-white">
              Payment history &amp; methods
            </CardTitle>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Consultation fees paid under each doctor along with SSLCommerz payment method and transaction ID
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="rounded-xl">
            <Link href="/dashboard/patient/payments">
              All payments
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {paymentsLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : recentPayments.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
              No payment records yet. Payments will appear here once you book an appointment.
            </div>
          ) : (
            <div className="space-y-3">
              {recentPayments.map((payment) => {
                const doctor = payment.appointment?.doctor;
                const methodLabel = resolvePaymentMethod(payment);
                return (
                  <div
                    key={payment.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-950 dark:text-white">
                        {doctor?.name ?? "Doctor unavailable"}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-300">
                          <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                          {methodLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                          <Receipt className="h-3 w-3" aria-hidden="true" />
                          {payment.transactionId}
                        </span>
                        <span>{formatDateTime(payment.createdAt)}</span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
                      <span className="text-base font-bold text-slate-950 dark:text-white">
                        {formatBdt(payment.amount)}
                      </span>
                      <Badge className={statusClass(payment.status)}>
                        {payment.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
