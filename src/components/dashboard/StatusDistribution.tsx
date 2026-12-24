import { cn } from "@/lib/utils";

type StatusItem = {
  status: string;
  count: number;
};

const statusBarColors: Record<string, string> = {
  COMPLETED: "bg-emerald-500",
  SCHEDULED: "bg-sky-500",
  INPROGRESS: "bg-amber-500",
  CANCELED: "bg-red-500",
};

const statusBadgeColors: Record<string, string> = {
  COMPLETED:
    "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200",
  SCHEDULED: "bg-sky-50 text-sky-800 dark:bg-sky-950/70 dark:text-sky-200",
  INPROGRESS: "bg-amber-50 text-amber-800 dark:bg-amber-950/70 dark:text-amber-200",
  CANCELED: "bg-red-50 text-red-800 dark:bg-red-950/70 dark:text-red-200",
};

export function StatusDistribution({
  items,
  emptyMessage = "No appointment status data yet.",
}: {
  items?: StatusItem[];
  emptyMessage?: string;
}) {
  if (!items || items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-4">
      {items.map((item) => {
        const key = item.status.toUpperCase();
        const percentage = total > 0 ? Math.round((item.count / total) * 100) : 0;
        const barColor = statusBarColors[key] ?? "bg-slate-400";
        const badgeColor =
          statusBadgeColors[key] ??
          "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200";

        return (
          <div key={item.status} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  badgeColor,
                )}
              >
                {item.status}
              </span>
              <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                {item.count}{" "}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  ({percentage}%)
                </span>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={cn("h-full rounded-full transition-all duration-500", barColor)}
                style={{ width: `${Math.max(percentage, item.count > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
