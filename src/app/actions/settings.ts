"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { canManageInventory, requireUser } from "@/lib/auth";
import { businessSchema, zodError } from "@/lib/validations";
import { dbErrorMessage } from "@/lib/action-utils";
import type { ActionResult } from "@/lib/types";

export async function saveBusinessAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const session = await requireUser();
  if (!canManageInventory(session.role)) {
    return { ok: false, error: "You do not have permission to change business settings." };
  }
  const parsed = businessSchema.safeParse({
    name: formData.get("name"),
    currency: formData.get("currency"),
    timezone: formData.get("timezone"),
  });
  if (!parsed.success) return { ok: false, error: zodError(parsed.error) };

  try {
    await prisma.business.update({
      where: { id: session.businessId },
      data: parsed.data,
    });
  } catch (error) {
    return { ok: false, error: dbErrorMessage(error, "Could not save settings.") };
  }

  revalidatePath("/");
  revalidatePath("/settings");
  return { ok: true };
}
