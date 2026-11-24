import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Users } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getCustomerDetail } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, humanize } from "@/lib/format";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Customer detail" };

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireUser();
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) notFound();

  const [customer, business] = await Promise.all([
    getCustomerDetail(session.businessId, id),
    prisma.business.findUnique({
      where: { id: session.businessId },
      select: { currency: true },
    }),
  ]);
  if (!customer) notFound();
  const currency = business?.currency ?? "USD";
  const completed = customer.sales.filter((sale) => sale.status === "COMPLETED");
  const lifetimeValue = completed.reduce((sum, sale) => sum + sale.salePrice, 0);

  return (
    <div className="space-y-6">
      <LinkButton href="/customers" className="h-9">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to customers
      </LinkButton>

      <PageHeader
        title={customer.name}
        description={customer.email ? `${customer.email} · ${customer.phone}` : customer.phone}
      />

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="space-y-4">
          <Card className="p-5">
            <p className="text-sm text-muted-foreground">Lifetime value</p>
            <p className="mt-2 text-3xl font-semibold tabular-nums">
              {formatCurrency(lifetimeValue, currency)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Across {completed.length} completed purchase(s)</p>
          </Card>
          <Card>
            <CardHeader title="Contact details" />
            <dl className="space-y-3 p-5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="font-medium">{customer.phone}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="font-medium">{customer.email ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Address</dt>
                <dd className="font-medium">{customer.address ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Added</dt>
                <dd className="font-medium">{formatDate(customer.createdAt)}</dd>
              </div>
            </dl>
            {customer.notes ? (
              <p className="border-t border-border px-5 py-4 text-sm text-muted-foreground">{customer.notes}</p>
            ) : null}
          </Card>
        </div>

        <Card>
          <CardHeader title="Purchase history" description={`${customer.sales.length} sale record(s)`} />
          {customer.sales.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Vehicle</th>
                    <th scope="col">Date</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Payment</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {customer.sales.map((sale) => (
                    <tr key={sale.id}>
                      <th scope="row" data-label="Vehicle">
                        <Link
                          href={`/vehicles/${sale.vehicleId}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {sale.vehicle.year} {sale.vehicle.make} {sale.vehicle.model}
                        </Link>
                      </th>
                      <td data-label="Date">{formatDate(sale.saleDate)}</td>
                      <td data-label="Amount" className="tabular-nums">
                        {formatCurrency(sale.salePrice, currency)}
                      </td>
                      <td data-label="Payment">{humanize(sale.paymentMethod)}</td>
                      <td data-label="Status">
                        <StatusBadge status={sale.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="flex flex-col items-center px-5 py-12 text-center text-sm text-muted-foreground">
              <Users className="mb-3 h-8 w-8 text-muted-foreground/60" aria-hidden="true" />
              No purchases recorded yet.
            </p>
          )}
        </Card>
      </section>
    </div>
  );
}
