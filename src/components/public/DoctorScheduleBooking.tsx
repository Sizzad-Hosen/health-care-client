"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  LockKeyhole,
  ShieldAlert,
} from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { buildAuthHref } from "@/lib/auth";
import { getApiErrorMessage } from "@/lib/errors";
import { useCreateAppointmentMutation } from "@/redux/features/appointment/appointmentApi";
import { useGetDoctorSchedulesQuery } from "@/redux/features/doctorSchedule/doctorScheduleApi";
import { useGetDoctorByIdQuery } from "@/redux/features/public/publicApi";
import { RootState } from "@/redux/store";

type DoctorScheduleBookingProps = {
  doctorId: string;
  doctorName: string;
  /** Slot chosen before the visitor was sent to login/register. */
  initialScheduleId?: string | null;
};

type SlotItem = {
  scheduleId: string;
  isBooked: boolean;
  schedule?: {
    startDate: string;
    endDate: string;
  };
};

function formatSchedule(schedule?: SlotItem["schedule"]) {
  if (!schedule) {
    return { date: "Schedule date unavailable", time: "Time unavailable" };
  }

  const start = new Date(schedule.startDate);
  const end = new Date(schedule.endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { date: "Schedule date unavailable", time: "Time unavailable" };
  }

  return {
    date: new Intl.DateTimeFormat("en", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(start),
    time: `${new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit",
    }).format(start)} - ${new Intl.DateTimeFormat("en", {
      hour: "numeric",
      minute: "2-digit",
    }).format(end)}`,
  };
}

const CLIENT_MOUNT_TIME = typeof window !== "undefined" ? Date.now() : 0;
const subscribeNoop = () => () => {};
const getClientNowSnapshot = () => CLIENT_MOUNT_TIME;
const getServerNowSnapshot = () => 0;

export function DoctorScheduleBooking({
  doctorId,
  doctorName,
  initialScheduleId,
}: DoctorScheduleBookingProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated, isInitialized } = useSelector(
    (state: RootState) => state.auth,
  );
  const [selectedScheduleId, setSelectedScheduleId] = useState(initialScheduleId ?? "");
  const now = useSyncExternalStore(
    subscribeNoop,
    getClientNowSnapshot,
    getServerNowSnapshot,
  );

  const isPatient = isInitialized && isAuthenticated && user?.role === "patient";
  const isOtherRole = isInitialized && isAuthenticated && Boolean(user) && user?.role !== "patient";

  // Logged-in patients get live availability from the authenticated endpoint.
  const {
    data: patientSchedulesData,
    isError: isPatientSchedulesError,
    isFetching: isPatientSchedulesFetching,
    refetch: refetchPatientSchedules,
  } = useGetDoctorSchedulesQuery(
    isPatient ? { doctorId, isBooked: false, page: 1, limit: 30 } : skipToken,
  );

  // Visitors (not logged in) see the doctor's public schedule list (shared cache with profile).
  const {
    data: doctorData,
    isLoading: isDoctorLoading,
    isError: isDoctorError,
    refetch: refetchDoctor,
  } = useGetDoctorByIdQuery(doctorId);

  const [createAppointment, { isLoading: isBooking }] = useCreateAppointmentMutation();

  const schedules: SlotItem[] = useMemo(() => {
    const source: SlotItem[] = isPatient
      ? (patientSchedulesData?.data ?? []).map((item) => ({
          scheduleId: item.scheduleId,
          isBooked: Boolean(item.isBooked),
          schedule: item.schedule
            ? { startDate: item.schedule.startDate, endDate: item.schedule.endDate }
            : undefined,
        }))
      : (doctorData?.data?.doctorSchedules ?? []).map((item) => ({
          scheduleId: item.scheduleId,
          isBooked: item.isBooked,
          schedule: item.schedule,
        }));

    return source
      .filter((item) => !item.isBooked)
      .filter((item) => {
        if (!item.schedule || now === 0) return true;
        const start = new Date(item.schedule.startDate).getTime();
        return Number.isNaN(start) || start > now;
      })
      .sort((a, b) => {
        const aStart = a.schedule ? new Date(a.schedule.startDate).getTime() : 0;
        const bStart = b.schedule ? new Date(b.schedule.startDate).getTime() : 0;
        return aStart - bStart;
      });
  }, [doctorData?.data?.doctorSchedules, isPatient, now, patientSchedulesData?.data]);

  const isLoadingSchedules = isPatient ? isPatientSchedulesFetching : isDoctorLoading;
  const isSchedulesError = isPatient ? isPatientSchedulesError : isDoctorError;

  const selectedSchedule = schedules.find((item) => item.scheduleId === selectedScheduleId);
  const selectedDisplay = formatSchedule(selectedSchedule?.schedule);
  const returnedWithSlot = Boolean(initialScheduleId) && isPatient;
  const preselectedUnavailable =
    Boolean(initialScheduleId) &&
    !isLoadingSchedules &&
    schedules.length > 0 &&
    selectedScheduleId === initialScheduleId &&
    !selectedSchedule;

  const retry = () => {
    if (isPatient) void refetchPatientSchedules();
    else void refetchDoctor();
  };

  const handleBook = async () => {
    if (!selectedSchedule) {
      toast({
        title: "Choose a schedule first",
        description: "Select an available date and time before confirming.",
        variant: "info",
      });
      return;
    }

    // Not signed in: remember doctor + slot, send to login and come back here afterwards.
    if (!isAuthenticated || !user) {
      const returnPath = `/doctors/${doctorId}?schedule=${encodeURIComponent(selectedSchedule.scheduleId)}`;
      toast({
        title: "Sign in to confirm your booking",
        description: "Log in or create a patient account. Your selected slot will be kept.",
        variant: "info",
      });
      router.push(buildAuthHref("/login", returnPath));
      return;
    }

    if (user.role !== "patient") {
      toast({
        title: "Patient account required",
        description: "Only patient accounts can book appointments.",
        variant: "error",
      });
      return;
    }

    try {
      const response = await createAppointment({
        doctorId,
        scheduleId: selectedSchedule.scheduleId,
      }).unwrap();
      const appointmentId = response.data?.id;

      toast({
        title: "Appointment booked",
        description: `Your slot with ${doctorName} is reserved. Continue to payment to complete it.`,
        variant: "success",
      });

      void refetchDoctor();

      // Redirect straight to the SSLCommerz gateway to pay the doctor's fee
      if (response.data?.paymentUrl) {
        window.location.assign(response.data.paymentUrl);
        return;
      }
      router.push(appointmentId ? `/payment/${appointmentId}` : "/dashboard/patient/appointments");
    } catch (error) {
      toast({
        title: "Booking failed",
        description: getApiErrorMessage(error, "Unable to book appointment. Please try another slot."),
        variant: "error",
      });
      setSelectedScheduleId("");
      retry();
    }
  };

  if (!isInitialized) {
    return (
      <Card className="rounded-2xl dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="flex items-center gap-3 p-6 text-sm text-slate-500 dark:text-slate-400">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Checking your booking access...
        </CardContent>
      </Card>
    );
  }

  if (isOtherRole) {
    return (
      <Card className="rounded-2xl border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950">
        <CardContent className="p-6 text-amber-950 dark:text-amber-50">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-semibold">Patient account required</h2>
          <p className="mt-2 text-sm leading-6 opacity-80">
            You are signed in as a {user?.role.replace("_", " ")}. Only patient accounts can book
            appointments.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <CardContent className="p-6">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            <CalendarCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
            Book an appointment
          </h2>
        </div>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          Pick an available slot and confirm your booking.
        </p>

        {returnedWithSlot && selectedSchedule ? (
          <div
            role="status"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs leading-5 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-100"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Welcome back, {user?.name}! Your selected slot is ready — review it and confirm below.
          </div>
        ) : null}

        {preselectedUnavailable ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            The slot you picked earlier is no longer available. Please choose another time.
          </div>
        ) : null}

        {!isAuthenticated ? (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300">
            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            You can browse slots now. You&apos;ll be asked to sign in or register when you confirm.
          </div>
        ) : null}

        {isLoadingSchedules ? (
          <div className="mt-5 grid gap-2" aria-label="Loading available schedules">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : isSchedulesError ? (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-50"
          >
            Available schedules could not be loaded.
            <Button type="button" variant="outline" className="mt-3 w-full" onClick={retry}>
              Retry
            </Button>
          </div>
        ) : schedules.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            No available schedules right now. The doctor may be fully booked.
          </div>
        ) : (
          <div
            role="radiogroup"
            aria-label="Available appointment slots"
            className="mt-5 grid max-h-[360px] gap-2 overflow-y-auto pr-1"
          >
            {schedules.map((item) => {
              const display = formatSchedule(item.schedule);
              const isSelected = selectedScheduleId === item.scheduleId;

              return (
                <button
                  key={item.scheduleId}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isBooking}
                  className={`rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500 dark:bg-emerald-950 dark:text-emerald-50"
                      : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800"
                  } disabled:cursor-not-allowed disabled:opacity-60`}
                  onClick={() => setSelectedScheduleId(item.scheduleId)}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span>
                      <span className="block text-sm font-semibold">{display.date}</span>
                      <span className="mt-1 flex items-center gap-1.5 text-xs opacity-75">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                        {display.time}
                      </span>
                    </span>
                    {isSelected ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        Available
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {selectedSchedule ? (
          <div className="mt-5 rounded-xl bg-slate-50 p-4 dark:bg-slate-950">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Selected slot with {doctorName}
            </p>
            <p className="mt-2 font-semibold text-slate-950 dark:text-white">
              {selectedDisplay.date}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300">{selectedDisplay.time}</p>
          </div>
        ) : null}

        <Button
          type="button"
          className="mt-5 h-11 w-full rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
          disabled={!selectedSchedule || isBooking || isLoadingSchedules}
          onClick={handleBook}
        >
          {isBooking ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Booking...
            </>
          ) : isAuthenticated ? (
            "Confirm booking"
          ) : (
            <>
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
              Sign in &amp; confirm booking
            </>
          )}
        </Button>

        {!isAuthenticated ? (
          <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
            New patient?{" "}
            <Link
              href={buildAuthHref(
                "/register",
                selectedSchedule
                  ? `/doctors/${doctorId}?schedule=${encodeURIComponent(selectedSchedule.scheduleId)}`
                  : `/doctors/${doctorId}`,
              )}
              className="font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              Create an account
            </Link>
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
