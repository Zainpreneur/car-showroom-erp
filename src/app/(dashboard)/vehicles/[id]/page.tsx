import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CarFront } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getVehicleDetail } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate, formatNumber, humanize } from "@/lib/format";
import { statusLabel } from "@/lib/types";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Vehicle detail" };

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireUser();
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isInteger(id)) notFound();

  const [vehicle, business] = await Promise.all([
    getVehicleDetail(session.businessId, id),
    prisma.business.findUnique({
      where: { id: session.businessId },
      select: { currency: true },
    }),
  ]);
  if (!vehicle) notFound();
  const currency = business?.currency ?? "USD";
  const margin = vehicle.sellingPrice > 0
    ? ((vehicle.sellingPrice - vehicle.costPrice) / vehicle.sellingPrice) * 100
    : 0;

  return (
    <div className="space-y-6">
      <LinkButton href="/vehicles" className="h-9">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to inventory
      </LinkButton>

      <PageHeader
        title={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
        description={`VIN ${vehicle.vin}`}
        action={<StatusBadge status={vehicle.status} />}
      />

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,1fr)]">
        <Card>
          <CardHeader title="Vehicle details" description="Specifications and pricing" />
          <dl className="grid gap-4 p-5 sm:grid-cols-2">
            {[
              ["Colour", vehicle.color ?? "Not specified"],
              ["Mileage", `${formatNumber(vehicle.mileage)} mi`],
              ["Body type", vehicle.bodyType ?? "Not specified"],
              ["Transmission", vehicle.transmission ?? "Not specified"],
              ["Fuel type", vehicle.fuelType ?? "Not specified"],
              ["Status", statusLabel[vehicle.status] ?? vehicle.status],
              ["Cost price", formatCurrency(vehicle.costPrice, currency)],
              ["Asking price", formatCurrency(vehicle.sellingPrice, currency)],
              ["Expected margin", `${margin.toFixed(1)}%`],
              ["Added", formatDate(vehicle.createdAt)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-sm font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          {vehicle.description ? (
            <p className="border-t border-border px-5 py-4 text-sm text-muted-foreground">{vehicle.description}</p>
          ) : null}
        </Card>

        <Card>
          <CardHeader title="Sale history" description={`${vehicle.sales.length} record(s)`} />
          {vehicle.sales.length ? (
            <ul className="divide-y divide-border">
              {vehicle.sales.map((sale) => (
                <li key={sale.id} className="space-y-2 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium">{sale.customer.name}</span>
                    <StatusBadge status={sale.status} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(sale.salePrice, currency)} · {humanize(sale.paymentMethod)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(sale.saleDate)} · {sale.salesperson.name}
                  </p>
                  {sale.notes ? <p className="text-xs text-muted-foreground">{sale.notes}</p> : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex flex-col items-center px-5 py-12 text-center text-sm text-muted-foreground">
              <CarFront className="mb-3 h-8 w-8 text-muted-foreground/60" aria-hidden="true" />
              No sales recorded for this vehicle.
            </p>
          )}
        </Card>
      </section>
    </div>
  );
}
