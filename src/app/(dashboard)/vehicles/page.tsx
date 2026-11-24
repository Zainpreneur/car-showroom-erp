import type { Metadata } from "next";
import Link from "next/link";
import { CarFront, Pencil, Plus, Search } from "lucide-react";
import { canManageInventory, requireUser } from "@/lib/auth";
import { getVehicles } from "@/lib/data";
import { getParam, getPositiveInt, type RawSearchParams } from "@/lib/search-params";
import { formatCurrency, formatNumber } from "@/lib/format";
import { VEHICLE_STATUSES, statusLabel } from "@/lib/types";
import { prisma } from "@/lib/prisma";
import { deleteVehicleAction, saveVehicleAction } from "@/app/actions/vehicles";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { StatusBadge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ActionDialog } from "@/components/forms/action-dialog";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { VehicleFields } from "@/components/forms/vehicle-fields";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Inventory" };

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const session = await requireUser();
  const params = await searchParams;
  const search = getParam(params, "search")?.trim() ?? "";
  const rawStatus = getParam(params, "status");
  const status = VEHICLE_STATUSES.includes(rawStatus as (typeof VEHICLE_STATUSES)[number])
    ? (rawStatus as (typeof VEHICLE_STATUSES)[number])
    : undefined;
  const page = getPositiveInt(getParam(params, "page"));

  const [result, business] = await Promise.all([
    getVehicles({ businessId: session.businessId, search: search || undefined, status, page }),
    prisma.business.findUnique({
      where: { id: session.businessId },
      select: { currency: true },
    }),
  ]);
  const currency = business?.currency ?? "USD";
  const canManage = canManageInventory(session.role);
  const filtered = Boolean(search || status);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Add, search and maintain every vehicle on the showroom floor."
        action={
          canManage ? (
            <ActionDialog
              triggerLabel="Add vehicle"
              triggerIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              title="Add a vehicle"
              description="Record a new vehicle and its pricing."
              action={saveVehicleAction}
              submitLabel="Add vehicle"
              size="lg"
            >
              <VehicleFields />
            </ActionDialog>
          ) : undefined
        }
      />

      <Card>
        <form method="get" action="/vehicles" className="flex flex-wrap items-end gap-3 p-4 sm:p-5">
          <div className="min-w-[14rem] flex-1">
            <label htmlFor="search" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Search vehicles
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
                placeholder="Make, model, VIN or colour"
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
              {VEHICLE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {statusLabel[item]}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" aria-hidden="true" />
            Search
          </Button>
          {filtered ? (
            <LinkButton href="/vehicles" className="h-10">
              Clear
            </LinkButton>
          ) : null}
        </form>
      </Card>

      <Card>
        <CardHeader
          title={`${result.total} vehicle${result.total === 1 ? "" : "s"}`}
          description={`Showing ${result.items.length ? (result.page - 1) * result.pageSize + 1 : 0}–${Math.min(result.page * result.pageSize, result.total)} of ${result.total}`}
        />
        {result.items.length ? (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Vehicle</th>
                    <th scope="col">VIN</th>
                    <th scope="col">Mileage</th>
                    <th scope="col">Cost</th>
                    <th scope="col">Asking price</th>
                    <th scope="col">Status</th>
                    {canManage ? <th scope="col">Actions</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((vehicle) => {
                    const margin =
                      vehicle.sellingPrice > 0
                        ? ((vehicle.sellingPrice - vehicle.costPrice) / vehicle.sellingPrice) * 100
                        : 0;
                    return (
                      <tr key={vehicle.id}>
                        <th scope="row" data-label="Vehicle">
                          <Link
                            href={`/vehicles/${vehicle.id}`}
                            className="font-medium text-primary hover:underline"
                          >
                            {vehicle.year} {vehicle.make} {vehicle.model}
                          </Link>
                          <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                            {[vehicle.color, vehicle.bodyType, vehicle.transmission, vehicle.fuelType]
                              .filter(Boolean)
                              .join(" · ") || "Details not specified"}
                          </span>
                        </th>
                        <td data-label="VIN" className="font-mono text-xs">
                          {vehicle.vin}
                        </td>
                        <td data-label="Mileage" className="tabular-nums">
                          {formatNumber(vehicle.mileage)} mi
                        </td>
                        <td data-label="Cost" className="tabular-nums">
                          {formatCurrency(vehicle.costPrice, currency)}
                        </td>
                        <td data-label="Asking price">
                          <span className="font-medium tabular-nums">
                            {formatCurrency(vehicle.sellingPrice, currency)}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {margin.toFixed(0)}% margin
                          </span>
                        </td>
                        <td data-label="Status">
                          <StatusBadge status={vehicle.status} />
                        </td>
                        {canManage ? (
                          <td data-label="Actions">
                            <div className="flex items-center gap-1">
                              <ActionDialog
                                triggerLabel="Edit"
                                triggerIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                                triggerVariant="ghost"
                                title="Edit vehicle"
                                description={`Update details for ${vehicle.year} ${vehicle.make} ${vehicle.model}.`}
                                action={saveVehicleAction}
                                size="lg"
                              >
                                <input type="hidden" name="id" value={vehicle.id} />
                                <VehicleFields vehicle={vehicle} />
                              </ActionDialog>
                              <ConfirmDialog
                                id={vehicle.id}
                                action={deleteVehicleAction}
                                label="Delete"
                                title="Delete this vehicle?"
                                description="The vehicle will be removed from inventory. Vehicles with sale records cannot be deleted."
                              />
                            </div>
                          </td>
                        ) : null}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination
              pathname="/vehicles"
              params={{ search: search || undefined, status }}
              page={result.page}
              pageCount={result.pageCount}
              total={result.total}
            />
          </>
        ) : (
          <EmptyState
            icon={<CarFront className="h-6 w-6" aria-hidden="true" />}
            title={filtered ? "No matching vehicles" : "No vehicles yet"}
            description={
              filtered
                ? "Try a different search term or clear the filters."
                : "Add your first vehicle to start tracking inventory."
            }
            action={
              canManage && !filtered ? (
                <ActionDialog
                  triggerLabel="Add vehicle"
                  triggerIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  title="Add a vehicle"
                  action={saveVehicleAction}
                  size="lg"
                >
                  <VehicleFields />
                </ActionDialog>
              ) : undefined
            }
          />
        )}
      </Card>
    </div>
  );
}
