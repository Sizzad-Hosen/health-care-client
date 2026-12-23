import { DoctorDetails } from "@/components/public/DoctorDetails";
import { PublicShell } from "@/components/public/PublicShell";
import { buildSeo } from "@/lib/seo";

export const metadata = buildSeo({
  title: "Doctor Details",
  description: "Explore doctor overview, credentials, specialties, consultation fees, and appointment schedules.",
  path: "/doctors",
});

export default async function DoctorDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const initialScheduleId = typeof query.schedule === "string" ? query.schedule : null;

  return (
    <PublicShell>
      <main className="bg-slate-50 py-12 dark:bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <DoctorDetails id={id} initialScheduleId={initialScheduleId} />
        </div>
      </main>
    </PublicShell>
  );
}
