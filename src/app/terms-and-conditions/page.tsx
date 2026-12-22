import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  FileText,
  Mail,
  Scale,
  ShieldCheck,
} from "lucide-react";
import { MotionSection } from "@/components/public/Motion";
import { PublicShell } from "@/components/public/PublicShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { buildSeo } from "@/lib/seo";

export const metadata = buildSeo({
  title: "Terms & Conditions",
  description:
    "CareFlow production terms and conditions governing accounts, doctor discovery, appointment booking, online payments, telemedicine, AI care tools, and platform usage.",
  path: "/terms-and-conditions",
});

type LegalSection = {
  id: string;
  number: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

const LAST_UPDATED = "December 22, 2026";
const EFFECTIVE_DATE = "January 1, 2026";

const termsSections: LegalSection[] = [
  {
    id: "acceptance",
    number: "01",
    title: "Acceptance of Terms & Eligibility",
    paragraphs: [
      "Welcome to CareFlow. By accessing, browsing, creating an account, or booking healthcare services through the CareFlow platform, you agree to be legally bound by these Terms & Conditions and our Privacy Policy.",
      "You must be at least 18 years old (or the age of legal majority in your jurisdiction) to create an account and enter into binding agreements. Parents or authorized legal guardians may book and manage appointments on behalf of minors or dependents under their legal responsibility.",
    ],
  },
  {
    id: "medical-disclaimer",
    number: "02",
    title: "Medical Disclaimer & Emergency Care",
    paragraphs: [
      "CareFlow is a digital healthcare technology platform that facilitates doctor discovery, scheduling, payment coordination, and patient record workflows. CareFlow itself does not practice medicine or substitute for independent clinical judgment.",
      "Any AI-assisted symptom checkers, specialty recommendations, or health blog articles provided on CareFlow are strictly for general educational and care-navigation purposes. They do not constitute medical diagnosis, clinical advice, or prescriptions.",
    ],
    bullets: [
      "If you are experiencing chest pain, difficulty breathing, severe bleeding, stroke symptoms, or any life-threatening emergency, contact emergency services or visit the nearest hospital emergency department immediately.",
      "Always consult a licensed physician before starting, changing, or stopping any medication or treatment plan.",
    ],
  },
  {
    id: "accounts-and-roles",
    number: "03",
    title: "Accounts, Verification & Security",
    paragraphs: [
      "CareFlow supports role-based accounts for Patients, Doctors, and Administrators. You are responsible for maintaining the confidentiality of your login credentials and for all activity conducted under your account.",
    ],
    bullets: [
      "Patients must provide accurate identity, contact, and relevant health information so practitioners can deliver safe care.",
      "Doctors must maintain valid medical registration (such as BMDC or applicable licensing authority) and keep qualifications, specialties, fees, and chambers accurate and up to date.",
      "Notify CareFlow immediately at support@careflow.health if you suspect unauthorized access to your account.",
    ],
  },
  {
    id: "appointments",
    number: "04",
    title: "Appointments, Scheduling & Cancellations",
    paragraphs: [
      "Appointment slots shown on CareFlow reflect live doctor schedules configured by practitioners or clinic administrators. Submitting a booking request reserves a slot subject to schedule availability and payment confirmation where required.",
    ],
    bullets: [
      "Please join telehealth consultations or arrive at the clinic on time with relevant prior reports, prescriptions, and identification.",
      "Clinics or doctors may occasionally reschedule appointments due to clinical emergencies; affected patients will be notified promptly to rebook or request a refund.",
      "Repeated no-shows or abusive booking behavior may result in temporary booking restrictions.",
    ],
  },
  {
    id: "payments-and-refunds",
    number: "05",
    title: "Consultation Fees, Payments & Refunds",
    paragraphs: [
      "Consultation fees are displayed transparently on each doctor profile prior to booking confirmation. Online payments are processed through certified third-party payment gateways; CareFlow stores payment status and transaction references rather than raw payment card numbers.",
    ],
    bullets: [
      "Paid appointments cancelled by the doctor or clinic are eligible for a full refund or priority rescheduling.",
      "Patient-initiated cancellation refunds depend on timely notice before the scheduled appointment window and gateway processing timelines (typically 5–10 business days).",
      "Applicable gateway or bank transaction charges may be governed by your payment provider's terms.",
    ],
  },
  {
    id: "prescriptions-and-telehealth",
    number: "06",
    title: "Prescriptions & Clinical Records",
    paragraphs: [
      "Digital prescriptions issued through CareFlow are generated exclusively by licensed physicians following a valid clinical consultation. CareFlow does not guarantee that any specific medication or controlled substance will be prescribed.",
      "Patients are responsible for verifying allergy information with their doctor and pharmacist and using prescribed medications strictly as directed.",
    ],
  },
  {
    id: "acceptable-use",
    number: "07",
    title: "Reviews, Content & Acceptable Use",
    paragraphs: [
      "Patients who complete an appointment may submit honest, constructive reviews about communication, clarity, and care experience. You agree not to misuse the platform or interfere with its security or integrity.",
    ],
    bullets: [
      "Do not post defamatory, fraudulent, discriminatory, or non-consensual private medical content.",
      "Do not scrape, reverse-engineer, bypass access controls, or automate unauthorized requests against CareFlow APIs.",
      "CareFlow reserves the right to moderate, remove violating content, or suspend accounts that breach these rules.",
    ],
  },
  {
    id: "intellectual-property",
    number: "08",
    title: "Intellectual Property",
    paragraphs: [
      "All CareFlow branding, interface designs, software code, clinical navigation copy, and original health guides are owned by or licensed to CareFlow and protected by applicable intellectual property laws. You are granted a limited, non-exclusive, revocable license to use the platform for personal healthcare access or authorized clinical operations.",
    ],
  },
  {
    id: "liability-and-termination",
    number: "09",
    title: "Limitation of Liability & Termination",
    paragraphs: [
      "To the maximum extent permitted by applicable law, CareFlow is provided on an 'as is' and 'as available' basis. CareFlow is not liable for indirect, incidental, or consequential damages arising from third-party clinical care, network interruptions, or user-provided inaccuracies.",
      "You may discontinue using CareFlow at any time. CareFlow may suspend or terminate access if required to protect patient safety, enforce security, comply with legal mandates, or remedy a material breach of these Terms.",
    ],
  },
  {
    id: "governing-law",
    number: "10",
    title: "Updates to Terms & Governing Law",
    paragraphs: [
      "We may revise these Terms & Conditions periodically to reflect platform improvements, clinical workflow updates, or regulatory changes. Material updates will be indicated by an updated revision date on this page.",
      "These Terms & Conditions are governed by the laws of Bangladesh, and any disputes shall be subject to the competent courts in Dhaka, Bangladesh, unless otherwise required by mandatory consumer protection law.",
    ],
  },
];

export default function TermsPage() {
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
              <Scale className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
              Legal & Compliance
            </Badge>
            <h1 className="mt-4 max-w-3xl text-3xl font-semibold tracking-tight sm:text-5xl">
              Terms &amp; Conditions
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
              Clear, transparent terms governing patient access, doctor profiles, appointment
              booking, online payments, telemedicine workflows, and acceptable use on CareFlow.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300 sm:text-sm">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                <CalendarDays className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                Last updated: {LAST_UPDATED}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                <FileText className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
                Effective: {EFFECTIVE_DATE} · Version 2.0
              </span>
            </div>
          </div>
        </section>

        {/* Body Content */}
        <MotionSection className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {/* Emergency Disclaimer Banner */}
          <div
            role="note"
            aria-label="Medical emergency notice"
            className="mb-8 flex flex-col gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 p-5 text-amber-950 sm:flex-row sm:items-start dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-100"
          >
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            <div className="text-sm leading-6">
              <p className="font-semibold">Important Medical Emergency Notice</p>
              <p className="mt-1 opacity-90">
                CareFlow is not an emergency medical service. In a medical emergency, call your
                local emergency number or go immediately to the nearest emergency hospital.
              </p>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[260px_1fr] lg:items-start">
            {/* Sticky Table of Contents */}
            <aside className="lg:sticky lg:top-24">
              <nav
                aria-label="Terms table of contents"
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  On this page
                </p>
                <ol className="mt-4 space-y-1.5 text-sm">
                  {termsSections.map((section) => (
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
                    Related pages
                  </p>
                  <Link
                    href="/privacy-policy"
                    className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-emerald-300"
                  >
                    Privacy Policy
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/privacy-settings"
                    className="flex items-center justify-between rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-emerald-300"
                  >
                    Privacy Settings
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </nav>
            </aside>

            {/* Legal Articles */}
            <div className="space-y-6">
              {termsSections.map((section) => (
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

              {/* Legal Contact CTA */}
              <Card className="rounded-2xl border-emerald-200/80 bg-emerald-50/60 shadow-sm dark:border-emerald-900/60 dark:bg-emerald-950/30">
                <CardContent className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
                  <div className="max-w-xl">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                      <span className="text-sm font-semibold">Questions about these terms?</span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                      Contact our compliance and support team at{" "}
                      <a
                        href="mailto:support@careflow.health"
                        className="font-semibold text-emerald-800 underline underline-offset-4 dark:text-emerald-200"
                      >
                        support@careflow.health
                      </a>{" "}
                      or manage your consent preferences anytime in Privacy Settings.
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button asChild variant="outline" className="rounded-xl">
                      <Link href="/privacy-settings">Privacy Settings</Link>
                    </Button>
                    <Button asChild className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
                      <Link href="/contact">
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        Contact Support
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </MotionSection>
      </main>
    </PublicShell>
  );
}
