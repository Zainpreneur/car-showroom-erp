import type { Metadata } from "next";
import { Building2, Database, ShieldCheck, UserRound } from "lucide-react";
import { canManageInventory, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveBusinessAction } from "@/app/actions/settings";
import { statusLabel } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/field";
import { ActionDialog } from "@/components/forms/action-dialog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Settings" };

const currencies = ["USD", "EUR", "GBP", "PKR", "INR", "AED", "SAR", "CAD", "AUD"];
const timezones = ["UTC", "America/New_York", "Europe/London", "Asia/Karachi", "Asia/Dubai", "Asia/Kolkata"];

export default async function SettingsPage() {
  const session = await requireUser();
  const canManage = canManageInventory(session.role);
  const business = await prisma.business.findUnique({
    where: { id: session.businessId },
    include: { _count: { select: { users: true, vehicles: true, customers: true, sales: true, expenses: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Business profile, account details and workspace information."
      />

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,1fr)]">
        <Card>
          <CardHeader
            title="Business profile"
            description="Used across dashboards and reports"
            action={
              business && canManage ? (
                <ActionDialog
                  triggerLabel="Edit details"
                  title="Edit business profile"
                  action={saveBusinessAction}
                  submitLabel="Save changes"
                >
                  <Field label="Business name" name="name">
                    <Input id="name" name="name" defaultValue={business.name} required minLength={2} />
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Currency" name="currency">
                      <Select id="currency" name="currency" defaultValue={business.currency}>
                        {currencies.map((code) => (
                          <option key={code} value={code}>
                            {code}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field label="Timezone" name="timezone">
                      <Select id="timezone" name="timezone" defaultValue={business.timezone}>
                        {timezones.map((zone) => (
                          <option key={zone} value={zone}>
                            {zone}
                          </option>
                        ))}
                      </Select>
                    </Field>
                  </div>
                </ActionDialog>
              ) : undefined
            }
          />
          <dl className="grid gap-4 p-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Name</dt>
              <dd className="mt-1 flex items-center gap-2 text-sm font-medium">
                <Building2 className="h-4 w-4 text-primary" aria-hidden="true" />
                {business?.name ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Currency</dt>
              <dd className="mt-1 text-sm font-medium">{business?.currency ?? "USD"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Timezone</dt>
              <dd className="mt-1 text-sm font-medium">{business?.timezone ?? "UTC"}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Created</dt>
              <dd className="mt-1 text-sm font-medium">
                {business ? new Date(business.createdAt).toLocaleDateString("en-US") : "—"}
              </dd>
            </div>
          </dl>
          {business?.description ? (
            <p className="border-t border-border px-5 py-4 text-sm text-muted-foreground">{business.description}</p>
          ) : null}
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                <UserRound className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Signed in as</h2>
                <p className="text-xs text-muted-foreground">{session.email}</p>
              </div>
            </div>
            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Name</dt>
                <dd className="font-medium">{session.name}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Role</dt>
                <dd className="font-medium">{statusLabel[session.role]}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">User ID</dt>
                <dd className="font-mono text-xs">#{session.id}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Access</h2>
                <p className="text-xs text-muted-foreground">Session secured with an httpOnly cookie</p>
              </div>
            </div>
          </Card>
        </div>
      </section>

      <Card>
        <CardHeader title="Workspace data" description="Record counts for the current business" />
        <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ["Team members", business?._count.users ?? 0],
            ["Vehicles", business?._count.vehicles ?? 0],
            ["Customers", business?._count.customers ?? 0],
            ["Sales", business?._count.sales ?? 0],
            ["Expenses", business?._count.expenses ?? 0],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-lg border border-border bg-muted/40 p-4">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="mt-1 text-xl font-semibold tabular-nums">{String(value)}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex items-center gap-3 p-5 text-sm text-muted-foreground">
        <Database className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        Data is stored locally with Prisma and SQLite. Set <code className="rounded bg-muted px-1.5 py-0.5 text-xs">DATABASE_URL</code>{" "}
        and <code className="rounded bg-muted px-1.5 py-0.5 text-xs">AUTH_SECRET</code> for a deployment.
      </Card>
    </div>
  );
}
