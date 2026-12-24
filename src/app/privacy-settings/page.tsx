import { SlidersHorizontal } from "lucide-react";
import { MotionSection } from "@/components/public/Motion";
import { PrivacySettingsClient } from "@/components/public/PrivacySettingsClient";
import { PublicShell } from "@/components/public/PublicShell";
import { Badge } from "@/components/ui/badge";
import { buildSeo } from "@/lib/seo";

export const metadata = buildSeo({
  title: "Privacy Settings",
  description:
    "Manage your CareFlow cookie consent, appointment reminder preferences, AI care guidance settings, and personal data rights.",
  path: "/privacy-settings",
});

export default function PrivacySettingsPage() {
  return (
    <PublicShell>
      <main className="bg-slate-50 dark:bg-slate-950">
        <section className="relative overflow-hidden border-b border-slate-200 bg-slate-950 py-14 text-white dark:border-slate-800">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl"
          />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Badge className="border border-emerald-400/30 bg-emerald-500/15 text-emerald-200">
              <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Privacy &amp; Consent Center
            </Badge>
            <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
              Privacy Settings
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
              Control how CareFlow handles optional cookies, appointment notifications, AI care
              personalization, and your personal data rights.
            </p>
          </div>
        </section>

        <MotionSection className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
          <PrivacySettingsClient />
        </MotionSection>
      </main>
    </PublicShell>
  );
}
