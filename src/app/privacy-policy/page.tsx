import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Database,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
} from "lucide-react";
import { MotionSection } from "@/components/public/Motion";
import { PublicShell } from "@/components/public/PublicShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { buildSeo } from "@/lib/seo";

export const metadata = buildSeo({
  title: "Privacy Policy",
  description:
    "How CareFlow collects, protects, stores, and governs patient accounts, appointments, prescriptions, payments, and privacy preferences.",
  path: "/privacy-policy",
});

type PolicySection = {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

const LAST_UPDATED = "December 22, 2026";

const trustPillars = [
  {
    icon: Lock,
    title: "Encrypted & Role-Scoped",
    summary: "Access to appointments and prescriptions is restricted by verified user role.",
  },
  {
    icon: Database,
    title: "Zero Raw Card Storage",
    summary: "Payments run through certified gateways; only transaction references are stored.",
  },
  {
    icon: UserCheck,
    title: "Patient-Controlled Choices",
    summary: "Manage cookies, reminders, AI context, and data requests in Privacy Settings.",
  },
];

const policySections: PolicySection[] = [
  {
    id: "information-we-collect",
    number: "01",
    title: "Information We Collect",
    paragraphs: [
      "We collect only the information necessary to provide secure healthcare discovery, appointment scheduling, digital prescriptions, and account management.",
    ],
    bullets: [
      "Account & Identity Data: Full name, email address, phone number, gender, address, profile photo, and (for doctors) medical registration numbers, qualifications, and chamber details.",
      "Care & Appointment Data: Selected doctor schedules, appointment statuses, digital prescriptions issued by your physician, and verified consultation reviews.",
      "Payment Metadata: Payment status, invoice identifiers, and gateway transaction references (never raw credit/debit card numbers or CVV).",
      "Technical & Security Data: Session cookies, authentication tokens, device/browser diagnostics, and security audit logs to prevent unauthorized access.",
    ],
  },
  {
    id: "how-we-use-data",
    number: "02",
    title: "How We Use Your Information",
    paragraphs: [
      "Your data is used strictly to operate, secure, and improve CareFlow healthcare workflows.",
    ],
    bullets: [
      "Facilitating doctor search, appointment booking, schedule confirmation, and online payment verification.",
      "Delivering consultation updates, prescription access, and account security notifications.",
      "Providing optional AI care-navigation guidance based on session context you choose to share.",
      "Preventing fraud, protecting patient safety, and complying with applicable healthcare and financial regulations.",
    ],
  },
  {
    id: "sensitive-health-data",
    number: "03",
    title: "Sensitive Health Information & Clinical Confidentiality",
    paragraphs: [
      "We treat clinical notes, prescriptions, and symptom queries as highly sensitive personal information. CareFlow enforces role-based access controls so patients view their own records and authorized treating doctors access only their assigned consultations.",
      "CareFlow never sells patient health data or personal contact records to third-party advertisers or data brokers.",
    ],
  },
  {
    id: "cookies-and-controls",
    number: "04",
    title: "Cookies & Privacy Settings",
    paragraphs: [
      "CareFlow uses strictly necessary HTTP-only cookies to keep authentication sessions secure. Optional cookies and communication preferences (such as appointment reminders, anonymized performance analytics, and health guide updates) can be toggled anytime from our Privacy Settings page.",
    ],
  },
  {
    id: "sharing-and-processors",
    number: "05",
    title: "When Information Is Shared",
    paragraphs: [
      "We share personal data only in limited, purpose-bound scenarios required to fulfill your care or legal obligations:",
    ],
    bullets: [
      "Treating Doctors & Clinics: Appointment and profile details required to prepare and deliver your consultation.",
      "Payment Gateways: Necessary transaction details to securely process consultation fees and refunds.",
      "Infrastructure & Security Providers: Vetted hosting, monitoring, and notification providers bound by strict confidentiality obligations.",
      "Legal Requirements: Only when required by valid court order, public health mandate, or applicable law.",
    ],
  },
  {
    id: "retention-and-security",
    number: "06",
    title: "Data Retention & Security Safeguards",
    paragraphs: [
      "We apply industry-standard safeguards including TLS encryption in transit, HTTP-only authentication cookies, strict backend proxy allowlists, and role-based authorization checks.",
      "Account and clinical workflow records are retained only for as long as your account remains active or as required by clinical record-keeping, tax, and regulatory obligations.",
    ],
  },
  {
    id: "your-rights",
    number: "07",
    title: "Your Privacy Rights",
    paragraphs: [
      "Subject to applicable medical record and legal retention requirements, you have the right to:",
    ],
    bullets: [
      "Access and review the personal information associated with your CareFlow account.",
      "Update or correct inaccurate profile information directly from your dashboard.",
      "Adjust optional cookie, notification, and AI personalization preferences in Privacy Settings.",
      "Request an export of your account data or request account deletion by contacting support@careflow.health.",
    ],
  },
  {
    id: "contact-privacy",
    number: "08",
    title: "Policy Updates & Privacy Contact",
    paragraphs: [
      "We may update this Privacy Policy as healthcare regulations or CareFlow features evolve. Any material update will be posted here with an updated revision date.",
      "For privacy inquiries, data export requests, or security reports, contact our Privacy & Compliance Desk at support@careflow.health (Dhaka, Bangladesh).",
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <main className="bg-slate-50 dark:bg-slate-950">
        {/* Hero Header */}
        <section className="relative overflow-hidden border-b border-slate-200 bg-slate-950 py-14 text-white dark:border-slate-800">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl"
          />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Badge className="border border-emerald-400/30 bg-emerald-500/15 text-emerald-200">
              <ShieldCheck className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Patient Data Protection
            </Badge>
            <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
              Privacy Policy
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
              Your trust is foundational to healthcare. This policy explains what data CareFlow
              collects, how we protect sensitive clinical workflows, and how you control your privacy.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-300 sm:text-sm">
                <CalendarDays className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                Last updated: {LAST_UPDATED}
              </span>
              <Button
                asChild
                size="sm"
                className="rounded-full bg-emerald-600 px-4 text-white hover:bg-emerald-500"
              >
                <Link href="/privacy-settings">
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  Manage Privacy Settings
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <MotionSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {/* Key Pillars */}
          <div className="mb-10 grid gap-4 md:grid-cols-3">
            {trustPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card
                  key={pillar.title}
                  className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <CardContent className="p-5">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h2 className="mt-4 text-base font-semibold text-slate-950 dark:text-white">
                      {pillar.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {pillar.summary}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
            {/* Sticky Table of Contents */}
            <aside className="lg:sticky lg:top-24">
              <nav
                aria-label="Privacy policy table of contents"
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  On this page
                </p>
                <ol className="mt-4 space-y-1.5 text-sm">
                  {policySections.map((section) => (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        className="flex items-start gap-2 rounded-lg px-2.5 py-1.5 text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-slate-300 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-200"
                      >
                        <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">
                          {section.number}
                        </span>
                        <span className="leading-snug">{section.title}</span>
                      </a>
                    </li>
                  ))}
                </ol>

                <div className="mt-6 space-y-2 border-t border-slate-100 pt-5 dark:border-slate-800">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Controls & Legal
                  </p>
                  <Link
                    href="/privacy-settings"
                    className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium text-emerald-700 transition-colors hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-950/60"
                  >
                    Privacy Settings
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/terms-and-conditions"
                    className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-emerald-300"
                  >
                    Terms &amp; Conditions
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </nav>
            </aside>

            {/* Policy Sections */}
            <div className="space-y-6">
              {policySections.map((section) => (
                <Card
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-24 rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <CardContent className="p-6 sm:p-8">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 font-mono text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        {section.number}
                      </span>
                      <h2 className="text-xl font-semibold text-slate-950 dark:text-white">
                        {section.title}
                      </h2>
                    </div>

                    <div className="mt-4 space-y-4 text-sm leading-7 text-slate-600 sm:text-base dark:text-slate-300">
                      {section.paragraphs.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>

                    {section.bullets ? (
                      <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-sm leading-6 text-slate-600 dark:border-slate-800 dark:text-slate-300">
                        {section.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2.5">
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500"
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </CardContent>
                </Card>
              ))}

              {/* Privacy Settings CTA */}
              <Card className="rounded-2xl border-emerald-200/80 bg-emerald-50/60 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/30">
                <CardContent className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
                  <div className="max-w-xl">
                    <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                      Manage your privacy preferences
                    </p>
                    <p className="mt-1.5 text-sm leading-6 text-slate-700 dark:text-slate-300">
                      Customize cookie consent, appointment reminder channels, AI guidance context,
                      or submit a data export/deletion request directly from Privacy Settings.
                    </p>
                  </div>
                  <Button
                    asChild
                    className="shrink-0 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
                  >
                    <Link href="/privacy-settings">
                      Open Privacy Settings
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </MotionSection>
      </main>
    </PublicShell>
  );
}
