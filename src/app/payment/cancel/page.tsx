import Link from "next/link";
import { XCircle, Search, CreditCard } from "lucide-react";
import { PublicShell } from "@/components/public/PublicShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function PaymentCancelPage() {
  return (
    <PublicShell>
      <main className="bg-slate-50 px-4 py-16 dark:bg-slate-950">
        <Card className="mx-auto max-w-lg rounded-2xl dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="p-8 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <XCircle className="h-8 w-8" />
            </span>
            <h1 className="mt-5 text-2xl font-bold text-slate-950 dark:text-white">
              Payment canceled
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              You canceled the payment checkout. The appointment has been marked canceled and the doctor&apos;s schedule slot has been released.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Button asChild className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
                <Link href="/doctors">
                  <Search className="h-4 w-4" />
                  Browse doctors
                </Link>
              </Button>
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
