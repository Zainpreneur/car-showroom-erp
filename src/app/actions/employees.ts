"use server";

import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canManagePeople, requireUser } from "@/lib/auth";
import { employeeSchema, employeeUpdateSchema, zodError } from "@/lib/validations";
import { dbErrorMessage, parseId } from "@/lib/action-utils";
import type { ActionResult } from "@/lib/types";

export async function createEmployeeAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManagePeople(session.role)) {
    return { ok: false, error: "Only admins can create staff accounts." };
  }
  const parsed = employeeSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role") ?? "SALESPERSON",
    phone: formData.get("phone"),
  });
  if (!parsed.success) return { ok: false, error: zodError(parsed.error) };

  try {
    await prisma.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash: await hash(parsed.data.password, 10),
        role: parsed.data.role,
        phone: parsed.data.phone ?? null,
        businessId: session.businessId,
      },
    });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not create the employee.") };
  }

  revalidatePath("/employees");
  return { ok: true };
}

export async function updateEmployeeAction(
  id: number,
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManagePeople(session.role)) {
    return { ok: false, error: "Only admins can update staff accounts." };
  }
  const employeeId = parseId(id);
  if (!employeeId) return { ok: false, error: "Invalid employee." };

  const parsed = employeeUpdateSchema.safeParse({
    name: formData.get("name") ?? undefined,
    role: formData.get("role") ?? undefined,
    phone: formData.get("phone") ?? undefined,
    active: formData.get("active") ?? undefined,
    password: formData.get("password") ?? undefined,
  });
  if (!parsed.success) return { ok: false, error: zodError(parsed.error) };

  const { password, ...data } = parsed.data;
  try {
    const result = await prisma.user.updateMany({
      where: { id: employeeId, businessId: session.businessId },
      data: {
        ...data,
        ...(password ? { passwordHash: await hash(password, 10) } : {}),
      },
    });
    if (result.count === 0) return { ok: false, error: "Employee not found." };
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not update the employee.") };
  }

  revalidatePath("/employees");
  return { ok: true };
}

export async function toggleEmployeeActiveAction(id: number): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManagePeople(session.role)) {
    return { ok: false, error: "Only admins can update staff accounts." };
  }
  const employeeId = parseId(id);
  if (!employeeId || employeeId === session.id) {
    return { ok: false, error: "You cannot change your own account status." };
  }

  const employee = await prisma.user.findFirst({
    where: { id: employeeId, businessId: session.businessId },
  });
  if (!employee) return { ok: false, error: "Employee not found." };

  try {
    await prisma.user.update({
      where: { id: employeeId },
      data: { active: !employee.active },
    });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not update the employee.") };
  }

  revalidatePath("/employees");
  return { ok: true };
}

export async function deleteEmployeeAction(id: number): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManagePeople(session.role)) {
    return { ok: false, error: "Only admins can remove staff accounts." };
  }
  const employeeId = parseId(id);
  if (!employeeId || employeeId === session.id) {
    return { ok: false, error: "You cannot remove your own account." };
  }

  const employee = await prisma.user.findFirst({
    where: { id: employeeId, businessId: session.businessId },
    include: { _count: { select: { sales: true } } },
  });
  if (!employee) return { ok: false, error: "Employee not found." };

  if (employee._count.sales > 0) {
    await prisma.user.update({ where: { id: employeeId }, data: { active: false } });
    revalidatePath("/employees");
    return { ok: true, data: undefined };
  }

  try {
    await prisma.user.delete({ where: { id: employeeId } });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not remove the employee.") };
  }

  revalidatePath("/employees");
  return { ok: true };
}
