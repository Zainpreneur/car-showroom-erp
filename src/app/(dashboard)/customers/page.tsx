import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus, Search, Users } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getCustomers } from "@/lib/data";
import { getParam, getPositiveInt, type RawSearchParams } from "@/lib/search-params";
import { formatDate } from "@/lib/format";
import { deleteCustomerAction, saveCustomerAction } from "@/app/actions/customers";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ActionDialog } from "@/components/forms/action-dialog";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { CustomerFields } from "@/components/forms/customer-fields";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const session = await requireUser();
  const params = await searchParams;
  const search = getParam(params, "search")?.trim() ?? "";
  const page = getPositiveInt(getParam(params, "page"));
  const result = await getCustomers({
    businessId: session.businessId,
    search: search || undefined,
    page,
  });
  const filtered = Boolean(search);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Keep buyer details, purchase history and follow-ups together."
        action={
          <ActionDialog
            triggerLabel="Add customer"
            triggerIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            title="Add a customer"
            description="Create a new buyer record."
            action={saveCustomerAction}
            submitLabel="Add customer"
          >
            <CustomerFields />
          </ActionDialog>
        }
      />

      <Card>
        <form method="get" action="/customers" className="flex flex-wrap items-end gap-3 p-4 sm:p-5">
          <div className="min-w-[16rem] flex-1">
            <label htmlFor="search" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Search customers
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
                placeholder="Name, email or phone"
                className="pl-9"
              />
            </div>
          </div>
          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" aria-hidden="true" />
            Search
          </Button>
          {filtered ? (
            <LinkButton href="/customers" className="h-10">
              Clear
            </LinkButton>
          ) : null}
        </form>
      </Card>

      <Card>
        <CardHeader
          title={`${result.total} customer${result.total === 1 ? "" : "s"}`}
          description="Contact details and lifetime purchase count"
        />
        {result.items.length ? (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Customer</th>
                    <th scope="col">Phone</th>
                    <th scope="col">Email</th>
                    <th scope="col">Purchases</th>
                    <th scope="col">Added</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((customer) => (
                    <tr key={customer.id}>
                      <th scope="row" data-label="Customer">
                        <Link
                          href={`/customers/${customer.id}`}
                          className="font-medium text-primary hover:underline"
                        >
                          {customer.name}
                        </Link>
                        {customer.address ? (
                          <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                            {customer.address}
                          </span>
                        ) : null}
                      </th>
                      <td data-label="Phone">{customer.phone}</td>
                      <td data-label="Email">{customer.email ?? "—"}</td>
                      <td data-label="Purchases">{customer._count.sales}</td>
                      <td data-label="Added">{formatDate(customer.createdAt)}</td>
                      <td data-label="Actions">
                        <div className="flex items-center gap-1">
                          <ActionDialog
                            triggerLabel="Edit"
                            triggerIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                            triggerVariant="ghost"
                            title="Edit customer"
                            description={`Update details for ${customer.name}.`}
                            action={saveCustomerAction}
                          >
                            <input type="hidden" name="id" value={customer.id} />
                            <CustomerFields customer={customer} />
                          </ActionDialog>
                          <ConfirmDialog
                            id={customer.id}
                            action={deleteCustomerAction}
                            label="Delete"
                            title="Delete this customer?"
                            description="Customers with recorded sales cannot be deleted."
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              pathname="/customers"
              params={{ search: search || undefined }}
              page={result.page}
              pageCount={result.pageCount}
              total={result.total}
            />
          </>
        ) : (
          <EmptyState
            icon={<Users className="h-6 w-6" aria-hidden="true" />}
            title={filtered ? "No matching customers" : "No customers yet"}
            description={
              filtered
                ? "Try a different search term or clear the filter."
                : "Add your first customer to start building buyer history."
            }
            action={
              !filtered ? (
                <ActionDialog
                  triggerLabel="Add customer"
                  triggerIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                  title="Add a customer"
                  action={saveCustomerAction}
                >
                  <CustomerFields />
                </ActionDialog>
              ) : undefined
            }
          />
        )}
      </Card>
    </div>
  );
}
