"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/types";

export function SimpleActionButton({
  id,
  action,
  children,
  label,
  variant = "secondary",
  size = "sm",
  icon,
}: {
  id: number;
  action: (id: number) => Promise<ActionResult>;
  children: ReactNode;
  label: string;
  variant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  size?: "sm" | "md" | "icon";
  icon?: ReactNode;
}) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <span className="inline-flex flex-col items-start">
      <Button
        type="button"
        variant={variant}
        size={size}
        aria-label={label}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const result = await action(id);
            if (!result.ok) setError(result.error);
          })
        }
      >
        {icon}
        {children}
      </Button>
      {error ? (
        <span role="alert" className="mt-1 max-w-[12rem] text-xs text-red-600">
          {error}
        </span>
      ) : null}
    </span>
  );
}
