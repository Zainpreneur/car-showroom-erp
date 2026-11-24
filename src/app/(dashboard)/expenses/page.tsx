import type { Metadata } from "next";
import { Pencil, Plus, ReceiptText, Search } from "lucide-react";
import { canManageInventory, requireUser } from "@/lib/auth";
import { getExpenses } from "@/lib/data";
import { getParam, getPositiveInt, type RawSearchParams } from "@/lib/search-params";
import { formatCurrency, formatDate } from "@/lib/format";
import { EXPENSE_CATEGORIES } from "@/lib/types";
import { prisma } from "@/lib/prisma";
import { deleteExpenseAction, saveExpenseAction } from "@/app/actions/expenses";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { LinkButton } from "@/components/ui/link-button";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { ActionDialog } from "@/components/forms/action-dialog";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { ExpenseFields } from "@/components/forms/expense-fields";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Expenses" };

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>;
}) {
  const session = await requireUser();
  const params = await searchParams;
  const category = getParam(params, "category") ?? "";
  const page = getPositiveInt(getParam(params, "page"));
  const canManage = canManageInventory(session.role);

  const [result, business] = await Promise.all([
    getExpenses({
      businessId: session.businessId,
      category: category || undefined,
      page,
    }),
    prisma.business.findUnique({
      where: { id: session.businessId },
      select: { currency: true },
    }),
  ]);
  const currency = business?.currency ?? "USD";
  const filtered = Boolean(category);
  const pageTotal = result.items.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses"
        description="Track operating costs and see where the showroom budget goes."
        action={
          canManage ? (
            <ActionDialog
              triggerLabel="Add expense"
              triggerIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              title="Add an expense"
              description="Record a business cost."
              action={saveExpenseAction}
              submitLabel="Add expense"
            >
              <ExpenseFields />
            </ActionDialog>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">All-time expenses</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">
            {formatCurrency(result.allTimeTotal, currency)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">On this page</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{formatCurrency(pageTotal, currency)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-muted-foreground">Categories tracked</p>
          <p className="mt-2 text-2xl font-semibold tabular-nums">{EXPENSE_CATEGORIES.length}</p>
        </Card>
      </div>

      <Card>
        <form method="get" action="/expenses" className="flex flex-wrap items-end gap-3 p-4 sm:p-5">
          <div className="w-full sm:w-64">
            <label htmlFor="category" className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Category
            </label>
            <Select id="category" name="category" defaultValue={category}>
              <option value="">All categories</option>
              {EXPENSE_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" variant="primary">
            <Search className="h-4 w-4" aria-hidden="true" />
            Filter
          </Button>
          {filtered ? (
            <LinkButton href="/expenses" className="h-10">
              Clear
            </LinkButton>
          ) : null}
        </form>
      </Card>

      <Card>
        <CardHeader title={`${result.total} expense${result.total === 1 ? "" : "s"}`} description="Most recent first" />
        {result.items.length ? (
          <>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Category</th>
                    <th scope="col">Description</th>
                    <th scope="col">Date</th>
                    <th scope="col">Amount</th>
                    {canManage ? <th scope="col">Actions</th> : null}
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((expense) => (
                    <tr key={expense.id}>
                      <th scope="row" data-label="Category">
                        <span className="font-medium">{expense.category}</span>
                      </th>
                      <td data-label="Description">{expense.description ?? "—"}</td>
                      <td data-label="Date">{formatDate(expense.date)}</td>
                      <td data-label="Amount" className="font-medium tabular-nums text-red-600">
                        −{formatCurrency(expense.amount, currency)}
                      </td>
                      {canManage ? (
                        <td data-label="Actions">
                          <div className="flex items-center gap-1">
                            <ActionDialog
                              triggerLabel="Edit"
                              triggerIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                              triggerVariant="ghost"
                              title="Edit expense"
                              action={saveExpenseAction}
                            >
                              <input type="hidden" name="id" value={expense.id} />
                              <ExpenseFields expense={expense} />
                            </ActionDialog>
                            <ConfirmDialog
                              id={expense.id}
                              action={deleteExpenseAction}
                              label="Delete"
                              title="Delete this expense?"
                              description="The expense will be removed from your records."
                            />
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination
              pathname="/expenses"
              params={{ category: category || undefined }}
              page={result.page}
              pageCount={result.pageCount}
              total={result.total}
            />
          </>
        ) : (
          <EmptyState
            icon={<ReceiptText className="h-6 w-6" aria-hidden="true" />}
            title={filtered ? "No expenses in this category" : "No expenses yet"}
            description={
              filtered
                ? "Try another category or clear the filter."
                : "Record rent, payroll and other operating costs here."
            }
          />
        )}
      </Card>
    </div>
  );
}
