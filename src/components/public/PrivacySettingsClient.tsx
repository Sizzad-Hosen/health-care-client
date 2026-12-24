"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Cookie,
  Download,
  KeyRound,
  Lock,
  Mail,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCog,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

const STORAGE_KEY = "careflow_privacy_preferences_v1";
const PREFS_EVENT = "careflow-privacy-preferences-change";

type PrivacyPreferences = {
  essential: true;
  careReminders: boolean;
  aiPersonalization: boolean;
  analytics: boolean;
  healthUpdates: boolean;
  updatedAt: string | null;
};

const DEFAULT_PREFERENCES: PrivacyPreferences = {
  essential: true,
  careReminders: true,
  aiPersonalization: true,
  analytics: false,
  healthUpdates: false,
  updatedAt: null,
};

const DEFAULT_SNAPSHOT = JSON.stringify(DEFAULT_PREFERENCES);

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(PREFS_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(PREFS_EVENT, handler);
  };
}

function getSnapshot(): string {
  if (typeof window === "undefined") return DEFAULT_SNAPSHOT;
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? DEFAULT_SNAPSHOT;
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

function getServerSnapshot(): string {
  return DEFAULT_SNAPSHOT;
}

function parsePreferences(raw: string): PrivacyPreferences {
  try {
    const parsed = JSON.parse(raw) as Partial<PrivacyPreferences>;
    return {
      essential: true,
      careReminders:
        typeof parsed.careReminders === "boolean"
          ? parsed.careReminders
          : DEFAULT_PREFERENCES.careReminders,
      aiPersonalization:
        typeof parsed.aiPersonalization === "boolean"
          ? parsed.aiPersonalization
          : DEFAULT_PREFERENCES.aiPersonalization,
      analytics:
        typeof parsed.analytics === "boolean"
          ? parsed.analytics
          : DEFAULT_PREFERENCES.analytics,
      healthUpdates:
        typeof parsed.healthUpdates === "boolean"
          ? parsed.healthUpdates
          : DEFAULT_PREFERENCES.healthUpdates,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

type ToggleableKey = "careReminders" | "aiPersonalization" | "analytics" | "healthUpdates";

const preferenceItems: Array<{
  key: ToggleableKey;
  title: string;
  description: string;
  badge: string;
  icon: typeof Bell;
}> = [
  {
    key: "careReminders",
    title: "Appointment & Prescription Reminders",
    description:
      "Receive timely reminders for upcoming doctor visits, schedule changes, and newly issued digital prescriptions.",
    badge: "Recommended",
    icon: Bell,
  },
  {
    key: "aiPersonalization",
    title: "AI Care Guidance Context",
    description:
      "Allow CareFlow AI guidance to tailor specialty suggestions during your active session. Prompts are never sold or shared with advertisers.",
    badge: "Optional",
    icon: Sparkles,
  },
  {
    key: "analytics",
    title: "Performance & Accessibility Analytics",
    description:
      "Share privacy-preserving, aggregated usage metrics that help us improve page speed, doctor search relevance, and accessibility.",
    badge: "Optional",
    icon: Cookie,
  },
  {
    key: "healthUpdates",
    title: "Preventive Health Guides & Product Updates",
    description:
      "Occasional emails featuring seasonal preventive care checklists, verified specialist guides, and CareFlow platform improvements.",
    badge: "Optional",
    icon: Mail,
  },
];

export function PrivacySettingsClient() {
  const { toast } = useToast();
  const storedRaw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const storedPrefs = parsePreferences(storedRaw);

  const [draft, setDraft] = useState<Partial<PrivacyPreferences> | null>(null);
  const [deletionRequested, setDeletionRequested] = useState(false);

  const currentPrefs: PrivacyPreferences = {
    ...storedPrefs,
    ...(draft ?? {}),
    essential: true,
  };

  const hasUnsavedChanges =
    draft !== null &&
    (currentPrefs.careReminders !== storedPrefs.careReminders ||
      currentPrefs.aiPersonalization !== storedPrefs.aiPersonalization ||
      currentPrefs.analytics !== storedPrefs.analytics ||
      currentPrefs.healthUpdates !== storedPrefs.healthUpdates);

  const persistPreferences = (next: PrivacyPreferences, title: string, description: string) => {
    const payload: PrivacyPreferences = {
      ...next,
      essential: true,
      updatedAt: new Date().toISOString(),
    };

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      window.dispatchEvent(new Event(PREFS_EVENT));
      setDraft(null);
      toast({
        title,
        description,
        variant: "success",
      });
    } catch {
      toast({
        title: "Could not save preferences",
        description: "Browser storage is unavailable. Please check your browser privacy settings.",
        variant: "error",
      });
    }
  };

  const togglePreference = (key: ToggleableKey) => {
    setDraft({
      ...currentPrefs,
      [key]: !currentPrefs[key],
    });
  };

  const handleSave = () => {
    persistPreferences(
      currentPrefs,
      "Privacy preferences saved",
      "Your consent and communication settings have been updated.",
    );
  };

  const handleAcceptAll = () => {
    persistPreferences(
      {
        essential: true,
        careReminders: true,
        aiPersonalization: true,
        analytics: true,
        healthUpdates: true,
        updatedAt: null,
      },
      "All preferences enabled",
      "You can adjust individual privacy controls anytime.",
    );
  };

  const handleEssentialOnly = () => {
    persistPreferences(
      {
        essential: true,
        careReminders: false,
        aiPersonalization: false,
        analytics: false,
        healthUpdates: false,
        updatedAt: null,
      },
      "Essential-only mode saved",
      "Only strictly necessary security and session cookies remain active.",
    );
  };

  const handleDownloadSummary = () => {
    const summary = {
      platform: "CareFlow Healthcare",
      exportedAt: new Date().toISOString(),
      privacyPreferences: currentPrefs,
      dataRightsContact: "support@careflow.health",
      policyUrl: "/privacy-policy",
    };
    const blob = new Blob([JSON.stringify(summary, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "careflow-privacy-preferences.json";
    anchor.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Privacy summary downloaded",
      description: "Saved careflow-privacy-preferences.json to your device.",
      variant: "success",
    });
  };

  const formattedSavedAt = storedPrefs.updatedAt
    ? new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(storedPrefs.updatedAt))
    : null;

  return (
    <div className="space-y-8">
      {/* Quick Action Bar */}
      <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-slate-950 dark:text-white">
                Consent &amp; Cookie Controls
              </h2>
            </div>
            <p
              suppressHydrationWarning
              className="mt-1 text-sm text-slate-500 dark:text-slate-400"
            >
              {formattedSavedAt
                ? `Last saved on ${formattedSavedAt}.`
                : "Using default healthcare privacy settings. Customize below and save."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-xl"
              onClick={handleEssentialOnly}
            >
              Essential only
            </Button>
            <Button
              type="button"
              size="sm"
              className="rounded-xl bg-emerald-600 text-white hover:bg-emerald-700"
              onClick={handleAcceptAll}
            >
              Accept all
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Preference Switches */}
      <div className="space-y-4">
        {/* Strictly Necessary (Locked On) */}
        <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <Lock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-950 dark:text-white">
                    Strictly Necessary &amp; Security Cookies
                  </h3>
                  <Badge className="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
                    Always active
                  </Badge>
                </div>
                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                  Required for authenticated login sessions, CSRF protection, role-based dashboard
                  access, appointment booking, and secure payment verification. These cannot be
                  disabled.
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked="true"
              aria-label="Strictly Necessary and Security Cookies (always active)"
              disabled
              className="relative inline-flex h-7 w-12 shrink-0 cursor-not-allowed items-center rounded-full bg-emerald-600 opacity-75"
            >
              <span className="inline-block h-5 w-5 translate-x-6 rounded-full bg-white shadow-sm" />
            </button>
          </CardContent>
        </Card>

        {/* Toggleable Controls */}
        {preferenceItems.map((item) => {
          const Icon = item.icon;
          const checked = currentPrefs[item.key];
          return (
            <Card
              key={item.key}
              className="rounded-2xl border-slate-200/90 bg-white shadow-sm transition-colors hover:border-emerald-300/70 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-800"
            >
              <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
                <div className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-950 dark:text-white">
                        {item.title}
                      </h3>
                      <Badge variant="outline" className="rounded-full text-xs">
                        {item.badge}
                      </Badge>
                    </div>
                    <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={checked}
                  aria-label={`Toggle ${item.title}`}
                  onClick={() => togglePreference(item.key)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                    checked
                      ? "bg-emerald-600"
                      : "bg-slate-300 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                      checked ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </CardContent>
            </Card>
          );
        })}

        {/* Save Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {hasUnsavedChanges
              ? "You have unsaved privacy preference changes."
              : "All privacy preferences are up to date."}
          </p>
          <div className="flex flex-wrap gap-2">
            {hasUnsavedChanges ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="rounded-xl"
                onClick={() => setDraft(null)}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Discard
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              disabled={!hasUnsavedChanges}
              className="rounded-xl bg-emerald-600 px-5 text-white hover:bg-emerald-700 disabled:opacity-50"
              onClick={handleSave}
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Save preferences
            </Button>
          </div>
        </div>
      </div>

      {/* Account Security & Data Rights */}
      <section aria-label="Account security and data rights" className="space-y-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Data Rights &amp; Account Security
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-950 dark:text-white">
            Manage your account data
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="flex h-full flex-col p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                <UserCog className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-950 dark:text-white">
                Profile &amp; Password Security
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Review or update your personal details and keep your password strong from your
                authenticated dashboard.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild variant="outline" size="sm" className="rounded-xl">
                  <Link href="/dashboard/profile">Edit profile</Link>
                </Button>
                <Button asChild variant="ghost" size="sm" className="rounded-xl">
                  <Link href="/dashboard/change-password">
                    <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                    Password
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="flex h-full flex-col p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                <Download className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-950 dark:text-white">
                Export Privacy Summary
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Download a JSON record of your current consent settings, or contact support for a
                full clinical account data export.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-5 w-fit rounded-xl"
                onClick={handleDownloadSummary}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download JSON
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <CardContent className="flex h-full flex-col p-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold text-slate-950 dark:text-white">
                Account &amp; Data Deletion
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                Request deletion of your CareFlow account and eligible personal records, subject to
                statutory medical record retention rules.
              </p>
              {deletionRequested ? (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                  To verify identity and complete deletion, email{" "}
                  <a
                    href="mailto:support@careflow.health?subject=Account%20Data%20Deletion%20Request"
                    className="font-semibold underline"
                  >
                    support@careflow.health
                  </a>{" "}
                  from your registered address.
                </div>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-5 w-fit rounded-xl border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/60"
                  onClick={() => setDeletionRequested(true)}
                >
                  Request deletion
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Related Legal Documents */}
      <Card className="rounded-2xl border-slate-200/90 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <CardContent className="flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-slate-950 dark:text-white">
              Looking for full legal documentation?
            </p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Review our complete Privacy Policy and Terms &amp; Conditions anytime.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm" className="rounded-xl">
              <Link href="/privacy-policy">
                Privacy Policy
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="rounded-xl">
              <Link href="/terms-and-conditions">
                Terms &amp; Conditions
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
