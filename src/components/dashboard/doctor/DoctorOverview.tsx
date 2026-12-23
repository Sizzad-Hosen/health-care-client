"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  UserCog,
  UsersRound,
  Wallet,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { StatCard } from "@/components/dashboard/StatCard";
import { StatusDistribution } from "@/components/dashboard/StatusDistribution";
import { formatSchedule, statusClass, totalPages } from "@/components/dashboard/doctor/utils";
import { getUserInitials } from "@/lib/auth";
import { getApiErrorMessage } from "@/lib/errors";
import {
  useGetDoctorAppointmentsQuery,
  useGetDoctorMetaQuery,
  useUpdateAppointmentStatusMutation,
} from "@/redux/features/doctorDashboard/doctorDashboardApi";
import { DoctorAppointment } from "@/types/doctor-dashboard";

const statusFilters: Array<{ value: string; label: string }> = [
  { value: "", label: "All" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "INPROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELED", label: "Canceled" },
];

const appointmentStatuses: Array<NonNullable<DoctorAppointment["status"]>> = [
  "SCHEDULED",
  "INPROGRESS",
  "COMPLETED",
  "CANCELED",
];

export function DoctorOverview() {
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");

  const { data, isLoading } = useGetDoctorMetaQuery();
  const {
    data: appointmentsData,
    isLoading: appointmentsLoading,
    isFetching: appointmentsFetching,
    isError: appointmentsError,
    refetch: refetchAppointments,
  } = useGetDoctorAppointmentsQuery({
    page,
    limit: 10,
    status: statusFilter || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const [updateStatus, { isLoading: isUpdating }] = useUpdateAppointmentStatusMutation();

  const meta = data?.data;
  const appointments = appointmentsData?.data ?? [];
  const totalAppointments = appointmentsData?.meta?.total ?? appointments.length;
  const pages = totalPages(appointmentsData?.meta?.total, appointmentsData?.meta?.limit ?? 10);

  const appointmentCount = meta?.appointmentCount ?? totalAppointments;
  const patientCount =
    meta?.patientCount ??
    new Set(appointments.map((item) => item.patientId).filter(Boolean)).size;
  const reviewCount = meta?.reviewCount ?? 0;
  const totalRevenue = meta?.totalRevenue?._sum?.amount ?? 0;

  const statusDistribution =
    meta?.formattedAppointmentStatusDistribution?.length
      ? meta.formattedAppointmentStatusDistribution
      : Object.entries(
          appointments.reduce<Record<string, number>>((acc, item) => {
            const key = item.status ?? "SCHEDULED";
            acc[key] = (acc[key] ?? 0) + 1;
            return acc;
          }, {}),
        ).map(([status, count]) => ({ status, count }));

  const handleStatusChange = async (
    appointmentId: string,
    status: NonNullable<DoctorAppointment["status"]>,
  ) => {
    try {
      await updateStatus({ appointmentId, status }).unwrap();
      toast({
        title: "Appointment updated",
        description: `Status changed to ${status}.`,
        variant: "success",
      });
    } catch (error) {
      toast({
        title: "Status update failed",
        description: getApiErrorMessage(error, "Unable to update appointment status."),
        variant: "error",
      });
    }
  };

  if (isLoading && appointmentsLoading) {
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
        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          <div className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* KPI Metrics */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Appointments"
          value={String(appointmentCount)}
          helper="Total patient consultations"
          icon={CalendarCheck}
          tone="emerald"
        />
        <StatCard
          title="Patients"
          value={String(patientCount)}
          helper="Unique patients cared for"
          icon={UsersRound}
          tone="sky"
        />
        <StatCard
          title="Reviews"
          value={String(reviewCount)}
          helper="Verified patient feedback"
          icon={MessageSquare}
          tone="violet"
        />
        <StatCard
          title="Revenue"
          value={`BDT ${totalRevenue}`}
          helper="Paid consultation earnings"
          icon={Wallet}
          tone="amber"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start">
        {/* All Patient Booked Appointments */}
        <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardHeader className="space-y-4 pb-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-lg font-semibold text-slate-950 dark:text-white">
                  All booked patient appointments ({totalAppointments})
                </CardTitle>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Every patient booking with schedule time, payment status, and quick status updates
                </p>
              </div>
              <Button asChild variant="outline" size="sm" className="rounded-xl">
                <Link href="/dashboard/doctor/appointments">
                  Full view &amp; prescriptions
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Button>
            </div>

            <div
              role="group"
              aria-label="Filter appointments by status"
              className="flex flex-wrap gap-2"
            >
              {statusFilters.map((filter) => {
                const active = statusFilter === filter.value;
                return (
                  <button
                    key={filter.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setStatusFilter(filter.value);
                      setPage(1);
                    }}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                      active
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-slate-200 bg-slate-50 text-slate-600 hover:border-emerald-300 hover:text-emerald-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </CardHeader>

          <CardContent>
            {appointmentsLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
                  />
                ))}
              </div>
            ) : appointmentsError ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
              >
                <p className="font-semibold">Could not load booked appointments</p>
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
            ) : appointments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
                <p className="font-semibold text-slate-950 dark:text-white">
                  {statusFilter
                    ? `No ${statusFilter.toLowerCase()} appointments`
                    : "No patient bookings yet"}
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  {statusFilter
                    ? "Try selecting All to view every patient appointment."
                    : "Assign available schedule slots so patients can book appointments with you."}
                </p>
                {statusFilter ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-4 rounded-xl"
                    onClick={() => {
                      setStatusFilter("");
                      setPage(1);
                    }}
                  >
                    Show all appointments
                  </Button>
                ) : (
                  <Button
                    asChild
                    size="sm"
                    className="mt-4 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <Link href="/dashboard/doctor/schedules/assign">
                      <CalendarClock className="h-4 w-4" aria-hidden="true" />
                      Assign schedules
                    </Link>
                  </Button>
                )}
              </div>
            ) : (
              <>
                <div
                  className={`space-y-3 transition-opacity ${
                    appointmentsFetching ? "opacity-70" : "opacity-100"
                  }`}
                >
                  {appointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition-colors hover:border-emerald-200 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-emerald-800"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 items-center gap-3">
                          <Avatar className="h-10 w-10 shrink-0">
                            {appointment.patient?.profilePhoto ? (
                              <AvatarImage
                                src={appointment.patient.profilePhoto}
                                alt={appointment.patient.name ?? "Patient"}
                              />
                            ) : null}
                            <AvatarFallback className="bg-sky-100 text-xs font-semibold text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                              {getUserInitials(appointment.patient?.name ?? "PT")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-950 dark:text-white">
                              {appointment.patient?.name ?? "Patient"}
                            </p>
                            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
                              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              {formatSchedule(appointment.schedule)}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                              {appointment.patient?.email ? (
                                <span className="inline-flex items-center gap-1 truncate">
                                  <Mail className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  {appointment.patient.email}
                                </span>
                              ) : null}
                              {appointment.patient?.contactNumber ? (
                                <span className="inline-flex items-center gap-1">
                                  <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                                  {appointment.patient.contactNumber}
                                </span>
                              ) : null}
                            </div>
                          </div>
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

                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-700/60">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                            Set status:
                          </span>
                          {appointmentStatuses.map((status) => (
                            <Button
                              key={status}
                              type="button"
                              size="sm"
                              variant={appointment.status === status ? "default" : "outline"}
                              disabled={isUpdating || appointment.status === status}
                              onClick={() => void handleStatusChange(appointment.id, status)}
                              className="h-7 rounded-lg px-2.5 text-xs"
                            >
                              {status}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {pages > 1 ? (
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-xl"
                      disabled={page <= 1}
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      Previous
                    </Button>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Page {page} of {pages}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-xl"
                      disabled={page >= pages}
                      onClick={() => setPage((current) => Math.min(pages, current + 1))}
                    >
                      Next
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                ) : null}
              </>
            )}
          </CardContent>
        </Card>

        {/* Status Distribution & Clinical Shortcuts */}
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
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold text-slate-950 dark:text-white">
                Clinical quick actions
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2.5">
              <Button
                asChild
                className="justify-between rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
              >
                <Link href="/dashboard/doctor/schedules/assign">
                  <span className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4" aria-hidden="true" />
                    Assign new schedule slots
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-between rounded-xl">
                <Link href="/dashboard/doctor/schedules">
                  <span className="flex items-center gap-2">
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    View my schedules
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="justify-between rounded-xl">
                <Link href="/dashboard/profile">
                  <span className="flex items-center gap-2">
                    <UserCog className="h-4 w-4" aria-hidden="true" />
                    Update doctor profile
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
