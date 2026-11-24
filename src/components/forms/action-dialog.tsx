"use client";

import { useActionState, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AlertCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/forms/submit-button";
import type { ActionResult } from "@/lib/types";

export function ActionDialog({
  triggerLabel,
  triggerIcon,
  triggerVariant = "primary",
  title,
  description,
  action,
  children,
  submitLabel = "Save",
  pendingLabel = "Saving…",
  size = "md",
  disabled,
}: {
  triggerLabel: string;
  triggerIcon?: ReactNode;
  triggerVariant?: "primary" | "secondary" | "ghost" | "danger" | "success";
  title: string;
  description?: string;
  action: (previous: ActionResult | null, formData: FormData) => Promise<ActionResult>;
  children: ReactNode;
  submitLabel?: string;
  pendingLabel?: string;
  size?: "md" | "lg";
  disabled?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const headingId = useId();
  const [state, formAction] = useActionState<ActionResult | null, FormData>(action, null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const first = dialog?.querySelector<HTMLElement>("input:not([type=hidden]), select, textarea");
    first?.focus();
  }, [open]);

  useEffect(() => {
    if (submitted && state?.ok) {
      setOpen(false);
      setSubmitted(false);
    }
  }, [state, submitted]);

  return (
    <>
      <Button
        type="button"
        variant={triggerVariant}
        onClick={() => {
          setSubmitted(false);
          setOpen(true);
        }}
        disabled={disabled}
      >
        {triggerIcon}
        {triggerLabel}
      </Button>

      <dialog
        ref={dialogRef}
        className={size === "lg" ? "modal modal-lg" : "modal"}
        aria-labelledby={headingId}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) setOpen(false);
        }}
      >
        <form
          action={formAction}
          onSubmit={() => {
            setSubmitted(true);
          }}
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
            <div>
              <h2 id={headingId} className="text-lg font-semibold tracking-tight">
                {title}
              </h2>
              {description ? <p className="mt-1 text-sm text-muted-foreground">{description}</p> : null}
            </div>
            <button
              type="button"
              aria-label="Close dialog"
              className="-mr-1 rounded-md p-1.5 text-muted-foreground hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div
            className={`space-y-4 overflow-y-auto px-5 py-5 ${size === "lg" ? "max-h-[70vh]" : "max-h-[65vh]"}`}
          >
            {state && !state.ok ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {state.error}
              </div>
            ) : null}
            {children}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-muted/40 px-5 py-4">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <SubmitButton pendingText={pendingLabel}>{submitLabel}</SubmitButton>
          </div>
        </form>
      </dialog>
    </>
  );
}
