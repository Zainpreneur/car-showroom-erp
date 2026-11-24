"use client";

import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AlertCircle, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/lib/types";

export function ConfirmDialog({
  id,
  action,
  label = "Delete",
  title = "Are you sure?",
  description = "This action cannot be undone.",
  triggerIcon,
  triggerVariant = "danger",
}: {
  id: number;
  action: (id: number) => Promise<ActionResult>;
  label?: string;
  title?: string;
  description?: string;
  triggerIcon?: ReactNode;
  triggerVariant?: "primary" | "secondary" | "ghost" | "danger" | "success";
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const headingId = useId();
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    async () => action(id),
    null,
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (state?.ok) setOpen(false);
  }, [state]);

  return (
    <>
      <Button
        type="button"
        variant={triggerVariant}
        size="sm"
        aria-label={label}
        onClick={() => setOpen(true)}
      >
        {triggerIcon ?? <Trash2 className="h-4 w-4" aria-hidden="true" />}
        <span className="sr-only sm:not-sr-only">{label}</span>
      </Button>

      <dialog
        ref={dialogRef}
        className="modal max-w-md"
        aria-labelledby={headingId}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false);
        }}
      >
        <form action={formAction}>
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <h2 id={headingId} className="text-lg font-semibold tracking-tight">
              {title}
            </h2>
            <button
              type="button"
              aria-label="Close dialog"
              className="-mr-1 rounded-md p-1.5 text-muted-foreground hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="space-y-4 px-5 py-5">
            {state && !state.ok ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {state.error}
              </div>
            ) : null}
            <p className="text-sm text-muted-foreground">{description}</p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-muted/40 px-5 py-4">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={pending}>
              {pending ? "Working…" : label}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
