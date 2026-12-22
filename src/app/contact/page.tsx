import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/public/ContactForm";
import { MotionSection } from "@/components/public/Motion";
import { PublicShell } from "@/components/public/PublicShell";
import { buildSeo } from "@/lib/seo";

export const metadata = buildSeo({
  title: "Contact",
  description: "Contact CareFlow for patient support, clinic onboarding, or partnership questions.",
  path: "/contact",
});

const contactChannels = [
  {
    icon: Phone,
    label: "Support Hotline",
    value: "+880 1700 000 000",
  },
  {
    icon: Mail,
    label: "Email",
    value: "support@careflow.health",
  },
  {
    icon: MapPin,
    label: "Office",
    value: "Dhaka, Bangladesh",
  },
  {
    icon: Clock,
    label: "Support Hours",
    value: "Daily, 8:00 AM – 10:00 PM (BST)",
  },
];

export default function ContactPage() {
  return (
    <PublicShell>
      <main className="bg-slate-50 py-14 dark:bg-slate-950">
        <MotionSection className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:px-8">
          <div>
            <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
              Contact support
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-white">
              Talk to the CareFlow team
            </h1>
            <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
              Get help with appointments, payments, doctor onboarding, or privacy and account
              questions.
            </p>

            <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-1">
              {contactChannels.map((channel) => {
                const Icon = channel.icon;
                return (
                  <div
                    key={channel.label}
                    className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {channel.label}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-950 dark:text-white">
                        {channel.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <ContactForm />
        </MotionSection>
      </main>
    </PublicShell>
  );
}
