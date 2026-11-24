"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canManageInventory, requireUser } from "@/lib/auth";
import { expenseSchema, zodError } from "@/lib/validations";
import { dbErrorMessage, parseId } from "@/lib/action-utils";
import type { ActionResult } from "@/lib/types";

export async function saveExpenseAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManageInventory(session.role)) {
    return { ok: false, error: "You do not have permission to manage expenses." };
  }
  const parsed = expenseSchema.safeParse({
    id: formData.get("id") ?? undefined,
    category: formData.get("category"),
    description: formData.get("description"),
    amount: formData.get("amount"),
    date: formData.get("date"),
  });
  if (!parsed.success) return { ok: false, error: zodError(parsed.error) };

  const id = parseId(formData.get("id"));
  const { category, description, amount, date } = parsed.data;

  try {
    if (id) {
      const existing = await prisma.expense.findFirst({
        where: { id, businessId: session.businessId },
      });
      if (!existing) return { ok: false, error: "Expense not found." };
      await prisma.expense.update({
        where: { id },
        data: { category, description: description ?? null, amount, date: date ?? existing.date },
      });
    } else {
      await prisma.expense.create({
        data: {
          category,
          description: description ?? null,
          amount,
          date: date ?? new Date(),
          businessId: session.businessId,
        },
      });
    }
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not save the expense.") };
  }

  revalidatePath("/");
  revalidatePath("/expenses");
  revalidatePath("/reports");
  return { ok: true };
}

export async function deleteExpenseAction(id: number): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManageInventory(session.role)) {
    return { ok: false, error: "You do not have permission to manage expenses." };
  }
  const expenseId = parseId(id);
  if (!expenseId) return { ok: false, error: "Invalid expense." };

  try {
    const result = await prisma.expense.deleteMany({
      where: { id: expenseId, businessId: session.businessId },
    });
    if (result.count === 0) return { ok: false, error: "Expense not found." };
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not delete the expense.") };
  }

  revalidatePath("/");
  revalidatePath("/expenses");
  revalidatePath("/reports");
  return { ok: true };
}
