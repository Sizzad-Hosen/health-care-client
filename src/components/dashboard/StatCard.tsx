import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type StatTone = "emerald" | "sky" | "violet" | "amber";

const toneStyles: Record<
  StatTone,
  { iconBg: string; accent: string }
> = {
  emerald: {
    iconBg:
      "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/70 dark:bg-emerald-950/80 dark:text-emerald-300 dark:ring-emerald-800/60",
    accent: "from-emerald-500 to-teal-500",
  },
  sky: {
    iconBg:
      "bg-sky-50 text-sky-700 ring-1 ring-sky-200/70 dark:bg-sky-950/80 dark:text-sky-300 dark:ring-sky-800/60",
    accent: "from-sky-500 to-cyan-500",
  },
  violet: {
    iconBg:
      "bg-violet-50 text-violet-700 ring-1 ring-violet-200/70 dark:bg-violet-950/80 dark:text-violet-300 dark:ring-violet-800/60",
    accent: "from-violet-500 to-purple-500",
  },
  amber: {
    iconBg:
      "bg-amber-50 text-amber-700 ring-1 ring-amber-200/70 dark:bg-amber-950/80 dark:text-amber-300 dark:ring-amber-800/60",
    accent: "from-amber-500 to-orange-500",
  },
};

export function StatCard({
  title,
  value,
  helper,
  icon: Icon,
  tone = "emerald",
}: {
  title: string;
  value: string;
  helper: string;
  icon: LucideIcon;
  tone?: StatTone;
}) {
  const styles = toneStyles[tone];

  return (
    <Card className="group relative overflow-hidden rounded-2xl border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
      <div
        aria-hidden="true"
        className={cn("h-1 w-full bg-gradient-to-r opacity-85", styles.accent)}
      />
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {title}
            </p>
            <p className="mt-2 truncate text-3xl font-semibold tabular-nums tracking-tight text-slate-950 dark:text-white">
              {value}
            </p>
          </div>
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105",
              styles.iconBg,
            )}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
        </div>
        <p className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">
          {helper}
        </p>
      </CardContent>
    </Card>
  );
}
