"use client";

import Link from "next/link";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Receipt,
  RefreshCw,
  Stethoscope,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { StatCard } from "@/components/dashboard/StatCard";
import { getUserInitials } from "@/lib/auth";
import {
  useGetMyPaymentsQuery,
  useInitPaymentMutation,
} from "@/redux/features/patientDashboard/patientDashboardApi";
import { PaymentStatus } from "@/types/appointment";
import { PatientPayment } from "@/types/patient-dashboard";
import { formatDateTime, statusClass, totalPages } from "./utils";

type ApiErrorPayload = {
  data?: {
    message?: string;
  };
  error?: string;
};

export function resolvePaymentMethod(payment?: PatientPayment | null): string {
  if (!payment) return "Not initiated";
  if (payment.paymentMethod) return payment.paymentMethod;
  const gw = payment.paymentGatewayData;
  if (gw?.card_type && typeof gw.card_type === "string") return gw.card_type;
  const parts = [gw?.card_brand, gw?.card_issuer].filter(
    (v): v is string => typeof v === "string" && v.trim().length > 0,
  );
  if (parts.length > 0) return parts.join(" - ");
  if (
    payment.status === "PAID" ||
    payment.status === "APPROVED" ||
    payment.status === "COMPLETED"
  ) {
    return gw?.provider ? `${gw.provider} (Online)` : "SSLCommerz (Online)";
  }
  if (payment.status === "CANCELLED") {
    return "Cancelled";
  }
  return "Pending (SSLCommerz)";
}

export function formatBdt(amount?: number | null) {
  return `৳${Number(amount ?? 0).toLocaleString("en-US")}`;
}

export function PatientPayments() {
  const { toast } = useToast();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"" | PaymentStatus>("");
  const [payingId, setPayingId] = useState<string | null>(null);

  const { data, isFetching, isError, refetch } = useGetMyPaymentsQuery({
    page,
    limit: 8,
    status: statusFilter || undefined,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  const [initPayment] = useInitPaymentMutation();

  const payments = data?.data ?? [];
  const meta = data?.meta;
  const pages = totalPages(meta?.total, meta?.limit ?? 8);

  const handlePayNow = async (appointmentId: string) => {
    setPayingId(appointmentId);
    try {
      const response = await initPayment(appointmentId).unwrap();
      const paymentUrl = response.data?.paymentUrl;
      if (paymentUrl) {
        window.location.assign(paymentUrl);
        return;
      }
      toast({
        title: "Payment link unavailable",
        description: "Unable to open SSLCommerz checkout right now.",
        variant: "info",
      });
    } catch (error) {
      const err = error as ApiErrorPayload;
      toast({
        title: "Payment could not start",
        description: err.data?.message ?? err.error ?? "Please try again.",
        variant: "error",
      });
    } finally {
      setPayingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Payment KPI Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Total Paid"
          value={formatBdt(meta?.totalPaidAmount)}
          helper="Verified consultation payments"
          icon={Wallet}
          tone="emerald"
        />
        <StatCard
          title="Completed Payments"
          value={String(meta?.paidCount ?? 0)}
          helper="Confirmed via SSLCommerz"
          icon={CheckCircle2}
          tone="sky"
        />
        <StatCard
          title="Pending Payments"
          value={String(meta?.unpaidCount ?? 0)}
          helper="Awaiting online settlement"
          icon={Clock}
          tone="amber"
        />
      </div>

      {/* Filters & Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { label: "All payments", value: "" },
              { label: "Pending", value: "PENDING" },
              { label: "Paid", value: "PAID" },
              { label: "Approved", value: "APPROVED" },
              { label: "Completed", value: "COMPLETED" },
              { label: "Cancelled", value: "CANCELLED" },
            ] as const
          ).map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <Button
                key={tab.label}
                type="button"
                size="sm"
                variant={active ? "default" : "outline"}
                className={
                  active
                    ? "rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                    : "rounded-xl"
                }
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
              >
                {tab.label}
              </Button>
            );
          })}
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="rounded-xl"
          onClick={() => refetch()}
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Refresh
        </Button>
      </div>

      {/* Payment List */}
      {isFetching ? (
        <div className="grid gap-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Card key={index} className="rounded-2xl">
              <CardContent className="p-5">
                <div className="h-5 w-52 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="mt-3 h-4 w-72 animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
                <div className="mt-4 h-12 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800/70" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : isError ? (
        <Card className="rounded-2xl border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="p-8 text-center">
            <p className="font-semibold text-slate-950 dark:text-white">
              Unable to load payment history
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-4 rounded-xl"
              onClick={() => refetch()}
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : payments.length === 0 ? (
        <Card className="rounded-2xl border-slate-200/90 bg-white dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="p-8 text-center">
            <p className="font-semibold text-slate-950 dark:text-white">
              No payment records found
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Your consultation payments, doctor details, and payment methods will appear here.
            </p>
            <Button
              asChild
              size="sm"
              className="mt-4 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
            >
              <Link href="/doctors">Book a doctor</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {payments.map((payment) => {
            const doctor = payment.appointment?.doctor;
            const schedule = payment.appointment?.schedule;
            const apptStatus = payment.appointment?.status;
            const methodLabel = resolvePaymentMethod(payment);
            const specialties =
              doctor?.doctorSpecialties
                ?.map((item) => item.specialties?.title)
                .filter(Boolean) ?? [];
            const bankTranId =
              payment.paymentDetails?.bankTranId ??
              (typeof payment.paymentGatewayData?.bank_tran_id === "string"
                ? payment.paymentGatewayData.bank_tran_id
                : null);
            const cardIssuer =
              payment.paymentDetails?.cardIssuer ??
              (typeof payment.paymentGatewayData?.card_issuer === "string"
                ? payment.paymentGatewayData.card_issuer
                : null);
            const canPayNow =
              payment.status === "PENDING" && apptStatus !== "CANCELED";

            return (
              <Card
                key={payment.id}
                className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <CardContent className="p-5">
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    {/* Doctor Info */}
                    <div className="flex min-w-0 items-start gap-3.5">
                      <Avatar className="h-12 w-12 shrink-0">
                        {doctor?.profilePhoto ? (
                          <AvatarImage src={doctor.profilePhoto} alt={doctor.name} />
                        ) : null}
                        <AvatarFallback className="bg-emerald-100 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                          {getUserInitials(doctor?.name ?? "DR")}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-950 dark:text-white">
                            {doctor?.name ?? "Doctor unavailable"}
                          </p>
                          {specialties.map((title) => (
                            <Badge
                              key={title}
                              variant="secondary"
                              className="text-[11px]"
                            >
                              <Stethoscope className="mr-1 h-3 w-3" aria-hidden="true" />
                              {title}
                            </Badge>
                          ))}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {doctor?.designation ?? "Medical Specialist"}
                          {doctor?.currentWorkingPlace
                            ? ` • ${doctor.currentWorkingPlace}`
                            : ""}
                        </p>
                        {schedule ? (
                          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                            <CalendarClock className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            Slot: {formatDateTime(schedule.startDate)}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {/* Amount & Badges */}
                    <div className="flex flex-col items-start gap-2 lg:items-end">
                      <p className="text-xl font-bold text-slate-950 dark:text-white">
                        {formatBdt(payment.amount)}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge className={statusClass(payment.status)}>
                          {payment.status}
                        </Badge>
                        {apptStatus ? (
                          <Badge className={statusClass(apptStatus)}>
                            {apptStatus}
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* Payment Method & Transaction Metadata */}
                  <div className="mt-4 grid gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs sm:grid-cols-2 lg:grid-cols-4 dark:border-slate-800 dark:bg-slate-800/40">
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        Payment Method
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                        <CreditCard className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        {methodLabel}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        Transaction ID
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 break-all font-mono text-[11px] font-medium text-slate-700 dark:text-slate-200">
                        <Receipt className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        {payment.transactionId}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        Gateway / Bank Ref
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 truncate font-medium text-slate-700 dark:text-slate-200">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                        {cardIssuer || bankTranId || payment.paymentDetails?.provider || "SSLCommerz"}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                        Payment Date
                      </p>
                      <p className="mt-1 font-medium text-slate-700 dark:text-slate-200">
                        {formatDateTime(payment.createdAt)}
                      </p>
                    </div>
                  </div>

                  {canPayNow ? (
                    <div className="mt-4 flex justify-end">
                      <Button
                        type="button"
                        size="sm"
                        className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                        disabled={payingId === payment.appointmentId}
                        onClick={() => handlePayNow(payment.appointmentId)}
                      >
                        {payingId === payment.appointmentId ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CreditCard className="h-4 w-4" />
                        )}
                        Pay Now via SSLCommerz
                      </Button>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {payments.length > 0 ? (
        <div className="flex items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Page {page} of {pages}
          </p>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            disabled={page >= pages}
            onClick={() => setPage((current) => Math.min(pages, current + 1))}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
