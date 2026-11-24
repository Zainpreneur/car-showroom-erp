import type { Metadata } from "next";
import { CircleDollarSign, Plus, Search, Trash2 } from "lucide-react";
import { canManageInventory, requireUser } from "@/lib/auth";
import { getSales, getSalesOptions } from "@/lib/data";
import { getParam, getPositiveInt, type RawSearchParams } from "@/lib/search-params";
import { formatCurrency, formatDate, humanize } from "@/lib/format";
import { SALE_STATUSES } from "@/lib/types";
import { prisma } from "@/lib/prisma";
import {
  createSaleAction,
  deleteSaleAction,
  updateSaleStatusAction,
} from "@/app/actions/sales";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/badge";
import { ActionDialog } from "@/components/forms/action-dialog";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { StatusSelect } from "@/components/forms/status-select";
import { SaleFields } from "@/components/forms/sale-fields";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sales" };

export default async function SalesPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const session = await requireUser();
  const canManage = canManageInventory(session.role);
  const params = await searchParams;
  const search = getParam(params, "search")?.trim() ?? "";
  const rawStatus = getParam(params, "status");
  const status = SALE_STATUSES.includes(rawStatus as (typeof SALE_STATUSES)[number])
    ? (rawStatus as (typeof SALE_STATUSES)[number])
    : undefined;
  const page = getPositiveInt(getParam(params, "page"));

  const [result, options, business] = await Promise.all([
    getSales({ businessId: session.businessId, search: search || undefined, status, page }),
    getSalesOptions(session.businessId),
    prisma.business.findUnique({
      where: { id: session.businessId },
      select: { currency: true },
    }),
  ]);
  const currency = business?.currency ?? "USD";
  const filtered = Boolean(search || status);
  const totalRevenue = result.items
    .filter((sale) => sale.status === "COMPLETED")
    .reduce((sum, sale) => sum + sale.salePrice, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales"
        description="Record deals, manage their status and keep vehicle stock in sync."
        action={
          <ActionDialog
            triggerLabel="Record sale"
            triggerIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            title="Record a sale"
            description="The vehicle status updates automatically when the sale is saved."
            action={createSaleAction}
            submitLabel="Record sale"
            pendingLabel="Recording…"
            size="lg"
            disabled={options.vehicles.length === 0 || options.customers.length === 0}
          >
            <SaleFields vehicles={options.vehicles} customers={options.customers} />
          </ActionDialog>
        }
      />

      {options.vehicles.length === 0 || options.customers.length === 0 ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Add at least one available vehicle and one customer before recording a sale.{" "}
          <LinkButton href="/vehicles" className="h-auto p-0 text-amber-900 underline">
            Manage inventory
          </LinkButton>
        </p>
      ) : null}

      <Card>
        <form method="get" action="/sales" className="flex flex-wrap items-end gap-3 p-4 sm:p-5">
          <div className="min-w-[16rem] flex-1">
            <label htmlFor="search" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Search sales
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="search"
                name="search"
                defaultValue={search}
                placeholder="Vehicle or customer"
                className="pl-9"
              />
            </div>
          </div>
          <div className="w-full sm:w-44">
            <label htmlFor="status" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Status
            </label>
            <Select id="status" name="status" defaultValue={status ?? ""}>
              <option value="">All statuses</option>
              {SALE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item.charAt(0) + item.slice(1).toLowerCase()}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" aria-hidden="true" />
            Search
          </Button>
          {filtered ? (
            <LinkButton href="/sales" className="h-10">
              Clear
            </LinkButton>
          ) : null}
        </form>
      </Card>

      <Card>
        <CardHeader
          title={`${result.total} sale${result.total === 1 ? "" : "s"}`}
          description={`${formatCurrency(totalRevenue, currency)} completed revenue on this page`}
        />
        {result.items.length ? (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Vehicle</th>
                    <th scope="col">Customer</th>
                    <th scope="col">Salesperson</th>
                    <th scope="col">Date</th>
                    <th scope="col">Sale price</th>
                    <th scope="col">Gross profit</th>
                    <th scope="col">Payment</th>
                    <th scope="col">Status</th>
                    {canManage ? <th scope="col">Actions</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((sale) => {
                    const grossProfit = sale.vehicle ? sale.salePrice - sale.vehicle.costPrice : 0;
                    return (
                      <tr key={sale.id}>
                        <th scope="row" data-label="Vehicle">
                          <span className="font-medium">
                            {sale.vehicle.year} {sale.vehicle.make} {sale.vehicle.model}
                          </span>
                          <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                            Cost {formatCurrency(sale.vehicle.costPrice, currency)}
                          </span>
                        </th>
                        <td data-label="Customer">{sale.customer.name}</td>
                        <td data-label="Salesperson">{sale.salesperson.name}</td>
                        <td data-label="Date">{formatDate(sale.saleDate)}</td>
                        <td data-label="Sale price" className="font-medium tabular-nums">
                          {formatCurrency(sale.salePrice, currency)}
                        </td>
                        <td
                          data-label="Gross profit"
                          className={`tabular-nums ${grossProfit >= 0 ? "text-emerald-700" : "text-red-600"}`}
                        >
                          {formatCurrency(grossProfit, currency)}
                        </td>
                        <td data-label="Payment">{humanize(sale.paymentMethod)}</td>
                        <td data-label="Status">
                          {canManage ? (
                            <StatusSelect
                              id={sale.id}
                              status={sale.status}
                              options={SALE_STATUSES}
                              action={updateSaleStatusAction}
                              label={`Status for sale ${sale.id}`}
                            />
                          ) : (
                            <StatusBadge status={sale.status} />
                          )}
                        </td>
                        {canManage ? (
                          <td data-label="Actions">
                            <ConfirmDialog
                              id={sale.id}
                              action={deleteSaleAction}
                              label="Delete"
                              title="Delete this sale?"
                              description="The sale will be removed and the vehicle returned to in-stock status."
                              triggerIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                            />
                          </td>
                        ) : null}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              pathname="/sales"
              params={{ search: search || undefined, status }}
              page={result.page}
              pageCount={result.pageCount}
              total={result.total}
            />
          </>
        ) : (
          <EmptyState
            icon={<CircleDollarSign className="h-6 w-6" aria-hidden="true" />}
            title={filtered ? "No matching sales" : "No sales recorded"}
            description={
              filtered
                ? "Try a different search term or clear the filters."
                : "Record your first sale to update revenue and inventory automatically."
            }
          />
        )}
      </Card>
    </div>
  );
}
