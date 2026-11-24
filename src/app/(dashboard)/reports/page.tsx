import type { Metadata } from "next";
import { BarChart3, CircleDollarSign, PiggyBank, TrendingDown, TrendingUp } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getDashboardSummary, getReportData } from "@/lib/data";
import { getParam, getPositiveInt, type RawSearchParams } from "@/lib/search-params";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/badge";
import { RevenueTrendChart } from "@/components/charts/revenue-trend-chart";
import { ExpenseBreakdownChart } from "@/components/charts/expense-breakdown-chart";
import { PerformanceChart } from "@/components/charts/performance-chart";
import { InventoryMixChart } from "@/components/charts/inventory-mix-chart";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const session = await requireUser();
  const params = await searchParams;
  const requestedMonths = getPositiveInt(getParam(params, "months"), 6);
  const months = [3, 6, 12, 24].includes(requestedMonths) ? requestedMonths : 6;

  const [report, summary, business] = await Promise.all([
    getReportData(session.businessId, months),
    getDashboardSummary(session.businessId),
    prisma.business.findUnique({
      where: { id: session.businessId },
      select: { currency: true },
    }),
  ]);
  const currency = business?.currency ?? "USD";
  const net = report.totalProfit - report.totalExpenses;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & analytics"
        description="Understand revenue, profitability and operating costs across the showroom."
        action={
          <form method="get" action="/reports">
            <label htmlFor="months" className="sr-only">
              Reporting period
            </label>
            <Select id="months" name="months" defaultValue={String(months)} className="h-10 w-40">
              {[3, 6, 12, 24].map((value) => (
                <option key={value} value={value}>
                  Last {value} months
                </option>
              ))}
            </Select>
            <Button type="submit" size="md" className="ms-2 h-10">
              Apply
            </Button>
          </form>
        }
      />

      <section aria-label="Report summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={formatCurrency(report.totalRevenue, currency)}
          hint="Completed sales in range"
          icon={<CircleDollarSign className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Gross profit"
          value={formatCurrency(report.totalProfit, currency)}
          hint={`${report.averageMargin.toFixed(1)}% average margin`}
          accent="green"
          icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Operating expenses"
          value={formatCurrency(report.totalExpenses, currency)}
          hint={`Expenses in the last ${months} months`}
          accent="amber"
          icon={<TrendingDown className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Net contribution"
          value={formatCurrency(net, currency)}
          hint="Gross profit less expenses"
          accent={net >= 0 ? "sky" : "red"}
          icon={<PiggyBank className="h-5 w-5" aria-hidden="true" />}
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(20rem,1fr)]">
        <Card>
          <CardHeader
            title="Sales performance"
            description={`Revenue and gross profit over the last ${months} months`}
          />
          <div className="p-3 sm:p-5">
            <RevenueTrendChart data={report.trend} currency={currency} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Inventory status" description="Units by current status" />
          <div className="p-3 sm:p-5">
            <InventoryMixChart
              data={[
                { status: "IN_STOCK", count: summary.inventory.inStock },
                { status: "RESERVED", count: summary.inventory.reserved },
                { status: "SOLD", count: summary.inventory.sold },
              ]}
            />
            <p className="mt-2 text-center text-xs text-muted-foreground">
              {formatNumber(summary.inventory.total)} vehicles · {formatCurrency(summary.inventoryValue, currency)} at cost
            </p>
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Team performance" description="Completed revenue by salesperson" />
          <div className="p-3 sm:p-5">
            {report.salespeople.length ? (
              <PerformanceChart data={report.salespeople} currency={currency} />
            ) : (
              <p className="py-16 text-center text-sm text-muted-foreground">No completed sales yet.</p>
            )}
          </div>
        </Card>
        <Card>
          <CardHeader title="Expense breakdown" description="Spend by category" />
          <div className="p-3 sm:p-5">
            {report.expenseCategories.length ? (
              <ExpenseBreakdownChart data={report.expenseCategories} currency={currency} />
            ) : (
              <p className="py-16 text-center text-sm text-muted-foreground">No expenses recorded yet.</p>
            )}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader title="Top salespeople" description="Ranked by completed revenue" />
          {report.salespeople.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Salesperson</th>
                    <th scope="col">Sales</th>
                    <th scope="col">Revenue</th>
                    <th scope="col">Gross profit</th>
                  </tr>
                </thead>
                <tbody>
                  {report.salespeople.map((person) => (
                    <tr key={person.name}>
                      <th scope="row" data-label="Salesperson" className="font-medium">
                        {person.name}
                      </th>
                      <td data-label="Sales">{person.count}</td>
                      <td data-label="Revenue" className="tabular-nums">
                        {formatCurrency(person.revenue, currency)}
                      </td>
                      <td data-label="Gross profit" className="tabular-nums text-emerald-700">
                        {formatCurrency(person.profit, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">No sales data.</p>
          )}
        </Card>

        <Card>
          <CardHeader title="Latest transactions" description="Most recent sales activity" />
          {report.recentSales.length ? (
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
                  {report.recentSales.map((sale) => (
                    <tr key={sale.id}>
                      <th scope="row" data-label="Vehicle">
                        {sale.vehicle.year} {sale.vehicle.make} {sale.vehicle.model}
                      </th>
                      <td data-label="Customer">{sale.customer.name}</td>
                      <td data-label="Date">{formatDate(sale.saleDate)}</td>
                      <td data-label="Amount" className="tabular-nums">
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
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">No transactions yet.</p>
          )}
        </Card>
      </section>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <BarChart3 className="h-4 w-4" aria-hidden="true" />
        Gross profit is sale price minus the recorded vehicle cost. All figures cover the selected reporting window
        unless stated otherwise.
      </p>
    </div>
  );
}
