import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CarFront, ChartNoAxesCombined, ClipboardList, UsersRound } from "lucide-react";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LoginForm } from "@/components/forms/login-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/");

  const userCount = await prisma.user.count();
  const needsSetup = userCount === 0;

  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-sidebar p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="relative flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-500">
            <CarFront className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-semibold">AutoDesk ERP</span>
        </div>

        <div className="relative max-w-lg">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            Run your showroom from one clear view.
          </h1>
          <p className="mt-4 text-slate-300">
            Inventory, customers, sales, expenses and performance — connected in one workspace built for
            dealership teams.
          </p>
          <ul className="mt-10 space-y-4">
            {[
              { icon: ClipboardList, text: "Track every vehicle from arrival to delivery" },
              { icon: UsersRound, text: "Keep customer history and follow-ups in one place" },
              { icon: ChartNoAxesCombined, text: "See revenue, profit and margins in real time" },
            ].map((item) => (
              <li key={item.text} className="flex items-center gap-3 text-sm text-slate-200">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 inset-ring-1 inset-ring-white/10">
                  <item.icon className="h-4 w-4 text-indigo-300" aria-hidden="true" />
                </span>
                {item.text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-xs text-slate-500">© {new Date().getFullYear()} AutoDesk ERP</p>
      </section>

      <section className="flex items-center justify-center bg-background px-4 py-10 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-primary text-white lg:hidden">
              <CarFront className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {needsSetup ? "Set up your showroom" : "Welcome back"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {needsSetup
                ? "Create the first admin account to get started."
                : "Sign in to continue to your workspace."}
            </p>
          </div>
          <div className="rounded-[var(--radius-card)] border border-border bg-card p-6 shadow-sm">
            <LoginForm
              needsSetup={needsSetup}
              showDemoCredentials={process.env.NODE_ENV !== "production"}
            />
          </div>
        </div>
      </section>
    </main>
  );
}
