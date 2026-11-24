"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { customerSchema, zodError } from "@/lib/validations";
import { dbErrorMessage, parseId } from "@/lib/action-utils";
import type { ActionResult } from "@/lib/types";

function formDataToInput(formData: FormData) {
  return {
    id: formData.get("id") ?? undefined,
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    address: formData.get("address"),
    notes: formData.get("notes"),
  };
}

export async function saveCustomerAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireUser();
  const parsed = customerSchema.safeParse(formDataToInput(formData));
  if (!parsed.success) return { ok: false, error: zodError(parsed.error) };

  const id = parseId(formData.get("id"));
  const { name, email, phone, address, notes } = parsed.data;

  try {
    if (id) {
      const existing = await prisma.customer.findFirst({
        where: { id, businessId: session.businessId },
      });
      if (!existing) return { ok: false, error: "Customer not found." };
      await prisma.customer.update({
        where: { id },
        data: { name, email: email || null, phone, address: address ?? null, notes: notes ?? null },
      });
    } else {
      await prisma.customer.create({
        data: {
          name,
          email: email || null,
          phone,
          address: address ?? null,
          notes: notes ?? null,
          businessId: session.businessId,
        },
      });
    }
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not save the customer.") };
  }

  revalidatePath("/");
  revalidatePath("/customers");
  return { ok: true };
}

export async function deleteCustomerAction(id: number): Promise<ActionResult> {
  const session = await requireUser();
  const customerId = parseId(id);
  if (!customerId) return { ok: false, error: "Invalid customer." };

  const sales = await prisma.sale.count({
    where: { customerId, businessId: session.businessId },
  });
  if (sales > 0) {
    return { ok: false, error: "Cannot delete a customer with existing sales records." };
  }

  try {
    const result = await prisma.customer.deleteMany({
      where: { id: customerId, businessId: session.businessId },
    });
    if (result.count === 0) return { ok: false, error: "Customer not found." };
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not delete the customer.") };
  }

  revalidatePath("/");
  revalidatePath("/customers");
  return { ok: true };
}
