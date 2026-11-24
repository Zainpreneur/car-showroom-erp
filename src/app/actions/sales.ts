"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canManageInventory, requireUser } from "@/lib/auth";
import { saleSchema, zodError } from "@/lib/validations";
import { dbErrorMessage, parseId } from "@/lib/action-utils";
import type { ActionResult, SaleStatus } from "@/lib/types";

export async function createSaleAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireUser();
  const parsed = saleSchema.safeParse({
    vehicleId: formData.get("vehicleId"),
    customerId: formData.get("customerId"),
    salePrice: formData.get("salePrice"),
    paymentMethod: formData.get("paymentMethod") ?? "CASH",
    status: formData.get("status") ?? "COMPLETED",
    notes: formData.get("notes"),
  });
  if (!parsed.success) return { ok: false, error: zodError(parsed.error) };

  const { vehicleId, customerId, salePrice, paymentMethod, status, notes } = parsed.data;

  const [vehicle, customer] = await Promise.all([
    prisma.vehicle.findFirst({ where: { id: vehicleId, businessId: session.businessId } }),
    prisma.customer.findFirst({ where: { id: customerId, businessId: session.businessId } }),
  ]);
  if (!vehicle) return { ok: false, error: "Vehicle not found in your inventory." };
  if (!customer) return { ok: false, error: "Customer not found." };
  if (vehicle.status === "SOLD") return { ok: false, error: "This vehicle has already been sold." };

  const activeSale = await prisma.sale.findFirst({
    where: {
      vehicleId,
      businessId: session.businessId,
      status: { in: ["PENDING", "COMPLETED"] },
    },
  });
  if (activeSale) {
    return { ok: false, error: "This vehicle already has an active sale record." };
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.sale.create({
        data: {
          vehicleId,
          customerId,
          salespersonId: session.id,
          salePrice,
          paymentMethod,
          status,
          notes: notes ?? null,
          businessId: session.businessId,
        },
      });
      if (status !== "CANCELLED") {
        await tx.vehicle.update({
          where: { id: vehicleId },
          data: { status: status === "PENDING" ? "RESERVED" : "SOLD" },
        });
      }
    });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not record the sale.") };
  }

  revalidatePath("/");
  revalidatePath("/sales");
  revalidatePath("/vehicles");
  revalidatePath("/reports");
  return { ok: true };
}

export async function updateSaleStatusAction(id: number, status: string): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManageInventory(session.role)) {
    return { ok: false, error: "You do not have permission to change sale statuses." };
  }
  const saleId = parseId(id);
  if (!saleId) return { ok: false, error: "Invalid sale." };
  if (!["PENDING", "COMPLETED", "CANCELLED"].includes(status)) {
    return { ok: false, error: "Invalid status." };
  }
  const nextStatus = status as SaleStatus;

  const existing = await prisma.sale.findFirst({
    where: { id: saleId, businessId: session.businessId },
  });
  if (!existing) return { ok: false, error: "Sale not found." };

  const vehicleStatus =
    nextStatus === "CANCELLED" ? "IN_STOCK" : nextStatus === "PENDING" ? "RESERVED" : "SOLD";

  try {
    await prisma.$transaction([
      prisma.sale.update({ where: { id: saleId }, data: { status: nextStatus } }),
      prisma.vehicle.update({ where: { id: existing.vehicleId }, data: { status: vehicleStatus } }),
    ]);
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not update the sale.") };
  }

  revalidatePath("/");
  revalidatePath("/sales");
  revalidatePath("/vehicles");
  revalidatePath("/reports");
  return { ok: true };
}

export async function deleteSaleAction(id: number): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManageInventory(session.role)) {
    return { ok: false, error: "You do not have permission to delete sales." };
  }
  const saleId = parseId(id);
  if (!saleId) return { ok: false, error: "Invalid sale." };

  const existing = await prisma.sale.findFirst({
    where: { id: saleId, businessId: session.businessId },
  });
  if (!existing) return { ok: false, error: "Sale not found." };

  try {
    await prisma.$transaction([
      prisma.sale.delete({ where: { id: saleId } }),
      prisma.vehicle.update({
        where: { id: existing.vehicleId },
        data: { status: "IN_STOCK" },
      }),
    ]);
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not delete the sale.") };
  }

  revalidatePath("/");
  revalidatePath("/sales");
  revalidatePath("/vehicles");
  revalidatePath("/reports");
  return { ok: true };
}
