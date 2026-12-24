"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowLeft,
  CalendarCheck,
  Lock,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { DarkModeToggle } from "@/components/public/DarkModeToggle";

const trustHighlights = [
  {
    icon: Stethoscope,
    title: "Verified medical specialists",
    detail: "Licensed practitioners across 20+ clinical specialties.",
  },
  {
    icon: CalendarCheck,
    title: "Real-time scheduling & payments",
    detail: "Book open slots, pay securely, and access prescriptions online.",
  },
  {
    icon: Lock,
    title: "Role-scoped clinical privacy",
    detail: "HTTP-only session cookies and protected patient workflows.",
  },
];

export function AuthShell({
  children,
  eyebrow,
  title,
  description,
}: {
  children: React.ReactNode;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
        {/* Brand Showcase Panel */}
        <section
          aria-label="CareFlow platform overview"
          className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-sky-500/15 blur-3xl"
          />

          <div className="relative z-10 flex items-center justify-between">
            <Link
              href="/"
              className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30 transition-transform duration-200 group-hover:scale-105">
                <Activity className="h-6 w-6" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-lg font-semibold tracking-tight text-white">
                  CareFlow
                </span>
                <span className="block text-xs text-slate-400">
                  Modern Healthcare Platform
                </span>
              </span>
            </Link>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="relative z-10 max-w-xl"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-200">
              <ShieldCheck className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              Encrypted Healthcare Access
            </div>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-white xl:text-5xl">
              Appointments, schedules, and patient care in one trusted workspace.
            </h1>
            <p className="mt-5 text-base leading-7 text-slate-300">
              Designed for patients, physicians, and clinic teams with seamless
              booking, digital prescriptions, and strict role-based security.
            </p>

            <ul className="mt-8 space-y-4">
              {trustHighlights.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-5 text-slate-300">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </motion.div>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400">
            <p suppressHydrationWarning>&copy; {new Date().getFullYear()} CareFlow Health</p>
            <div className="flex items-center gap-4">
              <Link
                href="/terms-and-conditions"
                className="transition-colors hover:text-emerald-300"
              >
                Terms &amp; Conditions
              </Link>
              <Link
                href="/privacy-policy"
                className="transition-colors hover:text-emerald-300"
              >
                Privacy Policy
              </Link>
              <Link
                href="/privacy-settings"
                className="transition-colors hover:text-emerald-300"
              >
                Privacy Settings
              </Link>
            </div>
          </div>
        </section>

        {/* Auth Form Workspace */}
        <section className="flex flex-col bg-slate-50 dark:bg-slate-950">
          <div className="flex items-center justify-between px-4 py-4 sm:px-8">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200/60 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-emerald-300"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
            <DarkModeToggle />
          </div>

          <div className="flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="w-full max-w-lg"
            >
              <div className="mb-6 flex items-center gap-3 lg:hidden">
                <Link
                  href="/"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white"
                >
                  <Activity className="h-5 w-5" aria-hidden="true" />
                </Link>
                <div>
                  <p className="font-semibold text-slate-950 dark:text-white">CareFlow</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Modern Healthcare Platform
                  </p>
                </div>
              </div>

              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                {eyebrow}
              </p>
              <h2 className="mt-1.5 text-3xl font-semibold tracking-tight text-slate-950 dark:text-white">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                {description}
              </p>

              <div className="mt-6">{children}</div>
            </motion.div>
          </div>
        </section>
      </div>
    </main>
  );
}
