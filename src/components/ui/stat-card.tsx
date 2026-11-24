import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "@/components/ui/card";

const accents = {
  indigo: "bg-indigo-50 text-indigo-600 ring-indigo-100",
  green: "bg-emerald-50 text-emerald-600 ring-emerald-100",
  amber: "bg-amber-50 text-amber-600 ring-amber-100",
  red: "bg-red-50 text-red-600 ring-red-100",
  slate: "bg-slate-100 text-slate-600 ring-slate-200",
  sky: "bg-sky-50 text-sky-600 ring-sky-100",
} as const;

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "indigo",
  className,
}: {
  label: string;
  value: string | number;
  hint?: ReactNode;
  icon?: ReactNode;
  accent?: keyof typeof accents;
  className?: string;
}) {
  return (
    <Card className={cn("p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
          {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
        </div>
        {icon ? (
          <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1", accents[accent])}>
            {icon}
          </span>
        ) : null}
      </div>
    </Card>
  );
}
