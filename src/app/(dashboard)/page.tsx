import Link from "next/link";
import {
  ArrowUpRight,
  CarFront,
  CircleDollarSign,
  ClipboardList,
  PiggyBank,
  TrendingUp,
  Users,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getDashboardSummary, getSalesTrend } from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { RevenueTrendChart } from "@/components/charts/revenue-trend-chart";
import { InventoryMixChart } from "@/components/charts/inventory-mix-chart";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireUser();
  const [summary, trend, business] = await Promise.all([
    getDashboardSummary(session.businessId),
    getSalesTrend(session.businessId, 6),
    prisma.business.findUnique({
      where: { id: session.businessId },
      select: { currency: true, name: true },
    }),
  ]);
  const currency = business?.currency ?? "USD";
  const month = summary.sales.month;
  const margin = month.revenue > 0 ? (month.profit / month.revenue) * 100 : 0;
  const expenses = summary.monthExpenses;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description={`Welcome back, ${session.name.split(" ")[0]}. Here is how ${business?.name ?? "your showroom"} is performing.`}
        action={
          <>
            <LinkButton href="/reports" className="h-10">
              View reports
            </LinkButton>
            <LinkButton href="/sales" variant="primary">
              <CircleDollarSign className="h-4 w-4" aria-hidden="true" />
              Record sale
            </LinkButton>
          </>
        }
      />

      <section aria-label="Key metrics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue this month"
          value={formatCurrency(month.revenue, currency)}
          hint={`${month.count} completed sale${month.count === 1 ? "" : "s"}`}
          icon={<CircleDollarSign className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Gross profit this month"
          value={formatCurrency(month.profit, currency)}
          hint={`${margin.toFixed(1)}% margin after vehicle cost`}
          accent="green"
          icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Vehicles in stock"
          value={summary.inventory.inStock}
          hint={`${summary.inventory.reserved} reserved · ${summary.inventory.total} total`}
          accent="sky"
          icon={<CarFront className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Active customers"
          value={summary.customers.total}
          hint={`${formatCurrency(summary.inventoryValue, currency)} inventory at cost`}
          accent="amber"
          icon={<Users className="h-5 w-5" aria-hidden="true" />}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(20rem,1fr)]">
        <Card>
          <CardHeader
            title="Revenue & profit trend"
            description="Last six months of completed sales"
            action={
              <Link href="/reports" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                Full analysis
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <div className="p-3 sm:p-5">
            <RevenueTrendChart data={trend} currency={currency} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Inventory mix" description="Current vehicle status breakdown" />
          <div className="p-3 sm:p-5">
            <InventoryMixChart
              data={[
                { status: "IN_STOCK", count: summary.inventory.inStock },
                { status: "RESERVED", count: summary.inventory.reserved },
                { status: "SOLD", count: summary.inventory.sold },
              ]}
            />
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
        <Card>
          <CardHeader
            title="Recent sales"
            description="Latest activity across all statuses"
            action={
              <Link href="/sales" className="text-xs font-medium text-primary hover:underline">
                View all
              </Link>
            }
          />
          {summary.recentSales.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Vehicle</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Date</th>
                    <th scope="col">Amount</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentSales.map((sale) => (
                    <tr key={sale.id}>
                      <th scope="row" data-label="Vehicle">
                        {sale.vehicle.year} {sale.vehicle.make} {sale.vehicle.model}
                      </th>
                      <td data-label="Customer">{sale.customer.name}</td>
                      <td data-label="Date">{formatDate(sale.saleDate)}</td>
                      <td data-label="Amount" className="font-medium tabular-nums">
                        {formatCurrency(sale.salePrice, currency)}
                      </td>
                      <td data-label="Status">
                        <StatusBadge status={sale.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">No sales recorded yet.</p>
          )}
        </Card>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Month to date</p>
                <p className="mt-2 text-2xl font-semibold tabular-nums">
                  {formatCurrency(month.revenue - expenses, currency)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Revenue less recorded expenses</p>
              </div>
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                <PiggyBank className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Revenue</dt>
                <dd className="font-medium tabular-nums">{formatCurrency(month.revenue, currency)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Expenses</dt>
                <dd className="font-medium tabular-nums text-red-600">−{formatCurrency(expenses, currency)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Year-to-date sales</dt>
                <dd className="font-medium tabular-nums">{summary.sales.year.count}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Keep the pipeline moving</h2>
                <p className="text-xs text-muted-foreground">
                  {summary.inventory.reserved > 0
                    ? `${summary.inventory.reserved} reserved vehicle${summary.inventory.reserved === 1 ? "" : "s"} awaiting completion.`
                    : "All vehicles are available or sold."}
                </p>
              </div>
            </div>
            <LinkButton href="/sales" variant="secondary" className="mt-4 w-full">
              Open sales board
            </LinkButton>
          </Card>
        </div>
      </section>
    </div>
  );
}
