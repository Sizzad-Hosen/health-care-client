import Link from "next/link";
import { CheckCircle2, CreditCard, CalendarCheck } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const tranId = typeof params.tran_id === "string" ? params.tran_id : "";
  const amount = typeof params.amount === "string" ? params.amount : "";

  return (
    <PublicShell>
      <main className="bg-slate-50 px-4 py-16 dark:bg-slate-950">
        <Card className="mx-auto max-w-lg rounded-2xl dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="p-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 className="h-8 w-8" />
            </span>
            <h1 className="mt-5 text-2xl font-bold text-slate-950 dark:text-white">
              Payment verified &amp; booking confirmed
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Your consultation payment was verified with SSLCommerz and your doctor schedule slot is confirmed.
            </p>
            {(tranId || amount) && (
              <div className="mt-5 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-left text-xs dark:border-slate-800 dark:bg-slate-800/50">
                {amount ? (
                  <p className="flex justify-between">
                    <span className="text-slate-500">Amount Paid</span>
                    <span className="font-semibold text-slate-950 dark:text-white">
                      ৳{Number(amount).toLocaleString("en-US")}
                    </span>
                  </p>
                ) : null}
                {tranId ? (
                  <p className="flex justify-between gap-3">
                    <span className="text-slate-500">Transaction ID</span>
                    <span className="break-all font-mono font-medium text-slate-900 dark:text-slate-200">
                      {tranId}
                    </span>
                  </p>
                ) : null}
              </div>
            )}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button asChild className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
                <Link href="/dashboard/patient/payments">
                  <CreditCard className="h-4 w-4" />
                  Payment history
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-xl">
                <Link href="/dashboard/patient/appointments">
                  <CalendarCheck className="h-4 w-4" />
                  My appointments
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </PublicShell>
  );
}
