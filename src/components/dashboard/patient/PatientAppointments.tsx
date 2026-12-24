"use client";

import Link from "next/link";
import { skipToken } from "@reduxjs/toolkit/query";
import { CreditCard, Loader2, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import {
  useGetMyAppointmentsQuery,
  useInitPaymentMutation,
} from "@/redux/features/patientDashboard/patientDashboardApi";
import { useGetReviewsQuery } from "@/redux/features/review/reviewApi";
import { RootState } from "@/redux/store";
import { formatAppointmentSchedule, statusClass, totalPages } from "./utils";
import { formatBdt, resolvePaymentMethod } from "./PatientPayments";
import { ReviewForm } from "./ReviewForm";

type ApiErrorPayload = {
  data?: {
    message?: string;
  };
  error?: string;
};

function getErrorMessage(error: unknown) {
  const apiError = error as ApiErrorPayload;

  return apiError.data?.message ?? apiError.error ?? "Unable to start payment.";
}

export function PatientAppointments() {
  const { toast } = useToast();
  const user = useSelector((state: RootState) => state.auth.user);
  const [page, setPage] = useState(1);
  const { data, isError, isFetching, refetch } = useGetMyAppointmentsQuery({
    page,
    limit: 8,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
  const { data: reviewsData } = useGetReviewsQuery(
    user?.email
      ? {
          patientEmail: user.email,
          limit: 100,
        }
      : skipToken,
  );
  const [initPayment, { isLoading: isPaying }] = useInitPaymentMutation();
  const appointments = data?.data ?? [];
  const pages = totalPages(data?.meta?.total, data?.meta?.limit ?? 8);
  const reviewedAppointments = new Map(
    (reviewsData?.data ?? [])
      .filter((review) => review.appointmentId)
      .map((review) => [review.appointmentId as string, review]),
  );

  const payNow = async (appointmentId: string) => {
    try {
      const response = await initPayment(appointmentId).unwrap();
      const paymentUrl = response.data?.paymentUrl;

      if (paymentUrl) {
        window.location.assign(paymentUrl);
        return;
      }

      toast({
        title: "Payment unavailable",
        description: "Payment URL was not returned. Please try again later.",
        variant: "info",
      });
    } catch (error) {
      toast({
        title: "Payment failed",
        description: getErrorMessage(error),
        variant: "error",
      });
    }
  };

  if (isFetching) {
    return (
      <div className="grid gap-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index}>
            <CardContent className="p-5">
              <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
              <div className="mt-4 h-4 w-64 animate-pulse rounded bg-slate-100" />
              <div className="mt-4 h-9 w-full animate-pulse rounded bg-slate-100" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (isError || appointments.length === 0) {
    return (
      <Card className="rounded-2xl border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="p-8 text-center">
          <p className="font-semibold text-slate-950 dark:text-white">
            No appointments yet
          </p>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Book a doctor to see appointment status, payment state, and reviews here.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button asChild className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
              <Link href="/doctors">Find doctors</Link>
            </Button>
            {isError ? (
              <Button
                type="button"
                variant="outline"
                className="rounded-xl"
                onClick={() => refetch()}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Refresh
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid gap-4">
        {appointments.map((appointment) => {
          const canReview = appointment.status === "COMPLETED";
          const isUnpaid =
            appointment.paymentStatus === "PENDING" &&
            appointment.status !== "CANCELED";
          const existingReview =
            appointment.review ?? reviewedAppointments.get(appointment.id) ?? null;
          const paymentMethod = appointment.payment
            ? resolvePaymentMethod(appointment.payment)
            : null;
          const feeAmount =
            appointment.payment?.amount ?? appointment.doctor?.appointmentFee;

          return (
            <Card key={appointment.id}>
              <CardContent className="p-5">
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                  <div>
                    <p className="font-semibold text-slate-950 dark:text-white">
                      {appointment.doctor?.name ?? "Doctor unavailable"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {appointment.doctor?.designation ?? "Healthcare specialist"}
                    </p>
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                      {formatAppointmentSchedule(appointment)}
                    </p>
                    {appointment.payment || feeAmount ? (
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        {feeAmount ? (
                          <span className="font-semibold text-slate-900 dark:text-white">
                            Fee: {formatBdt(feeAmount)}
                          </span>
                        ) : null}
                        {paymentMethod ? (
                          <span className="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-300">
                            <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                            {paymentMethod}
                          </span>
                        ) : null}
                        {appointment.payment?.transactionId ? (
                          <span className="font-mono text-[11px]">
                            Txn: {appointment.payment.transactionId}
                          </span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2 lg:justify-end">
                    <Badge className={statusClass(appointment.status)}>
                      {appointment.status ?? "UNKNOWN"}
                    </Badge>
                    <Badge className={statusClass(appointment.paymentStatus)}>
                      {appointment.paymentStatus ?? "UNKNOWN"}
                    </Badge>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  {isUnpaid ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={isPaying}
                      onClick={() => payNow(appointment.id)}
                    >
                      {isPaying ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CreditCard className="h-4 w-4" />
                      )}
                      Pay Now
                    </Button>
                  ) : null}
                  {canReview ? (
                    <ReviewForm
                      appointmentId={appointment.id}
                      existingReview={existingReview}
                    />
                  ) : null}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={page <= 1}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
        >
          Previous
        </Button>
        <p className="text-sm text-slate-500">
          Page {page} of {pages}
        </p>
        <Button
          type="button"
          variant="outline"
          disabled={page >= pages}
          onClick={() => setPage((current) => Math.min(pages, current + 1))}
        >
          Next
        </Button>
      </div>
    </>
  );
}
