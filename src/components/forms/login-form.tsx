"use client";

import { useActionState } from "react";
import { AlertCircle } from "lucide-react";
import { loginAction, registerAction } from "@/app/actions/auth";
import { Field, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/forms/submit-button";
import type { ActionResult } from "@/lib/types";

const initial: ActionResult = { ok: true };

export function LoginForm({
  needsSetup,
  showDemoCredentials,
}: {
  needsSetup: boolean;
  showDemoCredentials: boolean;
}) {
  const [loginState, loginFormAction] = useActionState(loginAction, initial);
  const [registerState, registerFormAction] = useActionState(registerAction, initial);
  const state = needsSetup ? registerState : loginState;
  const action = needsSetup ? registerFormAction : loginFormAction;

  return (
    <form action={action} className="space-y-4">
      {!state.ok ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {state.error}
        </div>
      ) : null}

      {needsSetup ? (
        <>
          <Field label="Full name" name="name">
            <Input id="name" name="name" autoComplete="name" required minLength={2} placeholder="Alex Morgan" />
          </Field>
          <Field label="Showroom name" name="businessName">
            <Input id="businessName" name="businessName" placeholder="My Showroom" />
          </Field>
        </>
      ) : null}

      <Field label="Email address" name="email">
        <Input id="email" name="email" type="email" autoComplete="email" required placeholder="you@showroom.com" />
      </Field>
      <Field
        label="Password"
        name="password"
        hint={needsSetup ? "At least 6 characters." : undefined}
      >
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete={needsSetup ? "new-password" : "current-password"}
          required
          minLength={6}
          placeholder="••••••••"
        />
      </Field>

      <SubmitButton className="w-full" pendingText={needsSetup ? "Creating account…" : "Signing in…"}>
        {needsSetup ? "Create admin account" : "Sign in"}
      </SubmitButton>

      {!needsSetup && showDemoCredentials ? (
        <div className="rounded-lg border border-border bg-muted/60 p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">Demo accounts</p>
          <p className="mt-1">admin@showroom.com / Admin123!</p>
          <p>sales@showroom.com / Sales123!</p>
        </div>
      ) : null}
    </form>
  );
}
