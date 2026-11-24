"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canManageInventory, requireUser } from "@/lib/auth";
import { vehicleSchema, zodError } from "@/lib/validations";
import { dbErrorMessage, parseId } from "@/lib/action-utils";
import type { ActionResult } from "@/lib/types";

function formDataToInput(formData: FormData) {
  return {
    id: formData.get("id") ?? undefined,
    make: formData.get("make"),
    model: formData.get("model"),
    year: formData.get("year"),
    vin: formData.get("vin"),
    color: formData.get("color"),
    mileage: formData.get("mileage") ?? 0,
    bodyType: formData.get("bodyType"),
    transmission: formData.get("transmission"),
    fuelType: formData.get("fuelType"),
    costPrice: formData.get("costPrice"),
    sellingPrice: formData.get("sellingPrice"),
    status: formData.get("status") ?? "IN_STOCK",
    description: formData.get("description"),
  };
}

export async function saveVehicleAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManageInventory(session.role)) {
    return { ok: false, error: "You do not have permission to manage inventory." };
  }
  const parsed = vehicleSchema.safeParse(formDataToInput(formData));
  if (!parsed.success) return { ok: false, error: zodError(parsed.error) };

  const id = parseId(formData.get("id"));
  const data = parsed.data;

  try {
    if (id) {
      const existing = await prisma.vehicle.findFirst({
        where: { id, businessId: session.businessId },
      });
      if (!existing) return { ok: false, error: "Vehicle not found." };
      await prisma.vehicle.update({
        where: { id },
        data: {
          make: data.make,
          model: data.model,
          year: data.year,
          vin: data.vin,
          color: data.color ?? null,
          mileage: data.mileage,
          bodyType: data.bodyType ?? null,
          transmission: data.transmission ?? null,
          fuelType: data.fuelType ?? null,
          costPrice: data.costPrice,
          sellingPrice: data.sellingPrice,
          status: data.status,
          description: data.description ?? null,
        },
      });
    } else {
      await prisma.vehicle.create({
        data: { ...data, businessId: session.businessId },
      });
    }
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not save the vehicle.") };
  }

  revalidatePath("/");
  revalidatePath("/vehicles");
  return { ok: true };
}

export async function deleteVehicleAction(id: number): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManageInventory(session.role)) {
    return { ok: false, error: "You do not have permission to manage inventory." };
  }
  const vehicleId = parseId(id);
  if (!vehicleId) return { ok: false, error: "Invalid vehicle." };

  const sale = await prisma.sale.findFirst({
    where: { vehicleId, businessId: session.businessId },
  });
  if (sale) {
    return { ok: false, error: "Cannot delete a vehicle with a sale record. Cancel or delete the sale first." };
  }

  try {
    const result = await prisma.vehicle.deleteMany({ where: { id: vehicleId, businessId: session.businessId } });
    if (result.count === 0) return { ok: false, error: "Vehicle not found." };
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not delete the vehicle.") };
  }

  revalidatePath("/");
  revalidatePath("/vehicles");
  return { ok: true };
}
