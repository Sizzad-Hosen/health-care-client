import { ArrowRight, CheckCircle2, Stethoscope, UserRound } from "lucide-react";
import { RegisterRole } from "./types";

type RegisterRoleSelectProps = {
  onSelect: (role: RegisterRole) => void;
};

const roleOptions: Array<{
  role: RegisterRole;
  title: string;
  description: string;
  highlights: string[];
  icon: typeof UserRound;
}> = [
  {
    role: "patient",
    title: "Join as Patient",
    description:
      "Find verified specialists, book appointments online, and access digital prescriptions.",
    highlights: ["Instant slot booking", "Prescription history"],
    icon: UserRound,
  },
  {
    role: "doctor",
    title: "Join as Doctor",
    description:
      "Publish your verified profile, manage consultation schedules, and issue prescriptions.",
    highlights: ["Schedule management", "Verified BMDC profile"],
    icon: Stethoscope,
  },
];

export function RegisterRoleSelect({ onSelect }: RegisterRoleSelectProps) {
  return (
    <div className="space-y-3.5" role="group" aria-label="Select account role">
      {roleOptions.map((option) => {
        const Icon = option.icon;
        return (
          <button
            key={option.role}
            type="button"
            onClick={() => onSelect(option.role)}
            className="group flex w-full items-start gap-4 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-950/60 dark:hover:border-emerald-500/70 dark:hover:bg-emerald-950/30"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-colors group-hover:bg-emerald-600 group-hover:text-white dark:bg-emerald-950 dark:text-emerald-300 dark:group-hover:bg-emerald-600 dark:group-hover:text-white">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>

            <span className="min-w-0 flex-1">
              <span className="flex items-center justify-between gap-2">
                <span className="text-base font-semibold text-slate-950 group-hover:text-emerald-800 dark:text-white dark:group-hover:text-emerald-300">
                  {option.title}
                </span>
                <ArrowRight
                  className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                  aria-hidden="true"
                />
              </span>
              <span className="mt-1 block text-xs leading-5 text-slate-600 dark:text-slate-300">
                {option.description}
              </span>
              <span className="mt-2.5 flex flex-wrap gap-3 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                {option.highlights.map((item) => (
                  <span key={item} className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
