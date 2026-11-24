"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { Select } from "@/components/ui/field";
import type { ActionResult } from "@/lib/types";

export function StatusSelect({
  id,
  status,
  options,
  action,
  label,
}: {
  id: number;
  status: string;
  options: readonly string[];
  action: (id: number, status: string) => Promise<ActionResult>;
  label: string;
}) {
  const [value, setValue] = useState(status);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function update(next: string) {
    setError(null);
    setValue(next);
    startTransition(async () => {
      const result = await action(id, next);
      if (!result.ok) {
        setError(result.error);
        setValue(status);
      }
    });
  }

  return (
    <div className="min-w-[8.5rem]">
      <Select
        aria-label={label}
        value={value}
        disabled={pending}
        onChange={(event) => update(event.target.value)}
        className={cn("h-8 text-xs", pending && "opacity-60")}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option
              .toLowerCase()
              .split("_")
              .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
              .join(" ")}
          </option>
        ))}
      </Select>
      {error ? (
        <p role="alert" className="mt-1 max-w-[14rem] text-xs text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
