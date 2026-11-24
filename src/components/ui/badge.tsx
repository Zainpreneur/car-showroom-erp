import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { statusLabel } from "@/lib/types";

type Tone = "neutral" | "primary" | "success" | "warning" | "danger" | "info";

const tones: Record<Tone, string> = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  primary: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  warning: "bg-amber-50 text-amber-700 ring-amber-200",
  danger: "bg-red-50 text-red-700 ring-red-200",
  info: "bg-sky-50 text-sky-700 ring-sky-200",
};

export function Badge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium inset-ring-1",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const tone: Tone =
    status === "COMPLETED" || status === "IN_STOCK" || status === "ACTIVE"
      ? "success"
      : status === "PENDING" || status === "RESERVED"
        ? "warning"
        : status === "CANCELLED" || status === "SOLD" || status === "INACTIVE"
          ? "neutral"
          : "info";
  return (
    <Badge tone={tone} className={className}>
      {statusLabel[status] ?? status.replaceAll("_", " ")}
    </Badge>
  );
}
