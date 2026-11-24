import type { Metadata } from "next";
import { Pencil, Plus, UserCheck, UserX, UserCog } from "lucide-react";
import { canManagePeople, requireUser } from "@/lib/auth";
import { getEmployees } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { statusLabel } from "@/lib/types";
import {
  createEmployeeAction,
  deleteEmployeeAction,
  toggleEmployeeActiveAction,
  updateEmployeeAction,
} from "@/app/actions/employees";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ActionDialog } from "@/components/forms/action-dialog";
import { ConfirmDialog } from "@/components/forms/confirm-dialog";
import { SimpleActionButton } from "@/components/forms/simple-action-button";
import { EmployeeFields } from "@/components/forms/employee-fields";
import { EmployeeEditFields } from "@/components/forms/employee-edit-fields";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Employees" };

export default async function EmployeesPage() {
  const session = await requireUser();
  const employees = await getEmployees(session.businessId);
  const canManage = canManagePeople(session.role);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employees"
        description="Manage staff accounts, roles and access to the showroom workspace."
        action={
          canManage ? (
            <ActionDialog
              triggerLabel="Add employee"
              triggerIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              title="Add an employee"
              description="Create a login and assign a role."
              action={createEmployeeAction}
              submitLabel="Create account"
              pendingLabel="Creating…"
            >
              <EmployeeFields />
            </ActionDialog>
          ) : undefined
        }
      />

      {!canManage ? (
        <p className="rounded-lg border border-border bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
          Only admins can change staff accounts. You can view the team directory below.
        </p>
      ) : null}

      <Card>
        <CardHeader title={`${employees.length} team member${employees.length === 1 ? "" : "s"}`} description="Showroom staff and their roles" />
        {employees.length ? (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Sales</th>
                  <th scope="col">Joined</th>
                  <th scope="col">Status</th>
                  {canManage ? <th scope="col">Actions</th> : null}
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => {
                  const updateFor = updateEmployeeAction.bind(null, employee.id);
                  const isSelf = employee.id === session.id;
                  return (
                    <tr key={employee.id}>
                      <th scope="row" data-label="Name">
                        <span className="font-medium">{employee.name}</span>
                        {isSelf ? (
                          <span className="mt-0.5 block text-xs font-normal text-muted-foreground">You</span>
                        ) : null}
                      </th>
                      <td data-label="Email">{employee.email}</td>
                      <td data-label="Role">{statusLabel[employee.role] ?? employee.role}</td>
                      <td data-label="Sales">{employee._count.sales}</td>
                      <td data-label="Joined">{formatDate(employee.createdAt)}</td>
                      <td data-label="Status">
                        <StatusBadge status={employee.active ? "ACTIVE" : "INACTIVE"} />
                      </td>
                      {canManage ? (
                        <td data-label="Actions">
                          <div className="flex items-center gap-1">
                            <ActionDialog
                              triggerLabel="Edit"
                              triggerIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
                              triggerVariant="ghost"
                              title="Edit employee"
                              description={`Update ${employee.name}'s account.`}
                              action={updateFor}
                            >
                              <EmployeeEditFields employee={employee} />
                            </ActionDialog>
                            {isSelf ? null : (
                              <>
                                <SimpleActionButton
                                  id={employee.id}
                                  action={toggleEmployeeActiveAction}
                                  label={employee.active ? `Deactivate ${employee.name}` : `Activate ${employee.name}`}
                                  icon={
                                    employee.active ? (
                                      <UserX className="h-4 w-4" aria-hidden="true" />
                                    ) : (
                                      <UserCheck className="h-4 w-4" aria-hidden="true" />
                                    )
                                  }
                                >
                                  <span className="sr-only">{employee.active ? "Deactivate" : "Activate"}</span>
                                </SimpleActionButton>
                                <ConfirmDialog
                                  id={employee.id}
                                  action={deleteEmployeeAction}
                                  label="Remove"
                                  title="Remove this employee?"
                                  description="Employees with sales are deactivated instead of deleted to preserve history."
                                />
                              </>
                            )}
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={<UserCog className="h-6 w-6" aria-hidden="true" />}
            title="No team members"
            description="Add staff accounts so your team can access the showroom."
          />
        )}
      </Card>
    </div>
  );
}
