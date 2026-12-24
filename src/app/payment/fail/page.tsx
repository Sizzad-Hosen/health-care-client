import Link from "next/link";
import { AlertCircle, CreditCard, RefreshCw } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default async function PaymentFailPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const appointmentId =
    typeof params.appointmentId === "string" ? params.appointmentId : "";
  const reason = typeof params.reason === "string" ? params.reason : "";

  return (
    <PublicShell>
      <main className="bg-slate-50 px-4 py-16 dark:bg-slate-950">
        <Card className="mx-auto max-w-lg rounded-2xl dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="p-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
              <AlertCircle className="h-8 w-8" />
            </span>
            <h1 className="mt-5 text-2xl font-bold text-slate-950 dark:text-white">
              Payment failed
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {reason ||
                "Your SSLCommerz transaction could not be completed. You can retry payment from your dashboard."}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {appointmentId ? (
                <Button asChild className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
                  <Link href={`/payment/${appointmentId}`}>
                    <RefreshCw className="h-4 w-4" />
                    Retry payment
                  </Link>
                </Button>
              ) : null}
              <Button asChild variant="outline" className="rounded-xl">
                <Link href="/dashboard/patient/payments">
                  <CreditCard className="h-4 w-4" />
                  Payment history
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </PublicShell>
  );
}
