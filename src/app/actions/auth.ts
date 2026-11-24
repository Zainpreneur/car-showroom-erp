"use server";

import { compare } from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { clearSession, createSession } from "@/lib/auth";
import { loginSchema, registerSchema, zodError } from "@/lib/validations";
import type { ActionResult } from "@/lib/types";

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

export async function loginAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: field(formData, "email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, error: zodError(parsed.error) };

  const matches = await prisma.user.findMany({ where: { email: parsed.data.email } });
  const user = matches.length === 1 ? matches[0] : null;
  if (!user || !user.active || !(await compare(parsed.data.password, user.passwordHash))) {
    return { ok: false, error: "Invalid email or password" };
  }

  await createSession({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as "ADMIN" | "MANAGER" | "SALESPERSON",
    businessId: user.businessId,
  });
  redirect("/");
}

export async function registerAction(
  _previous: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    password: formData.get("password"),
    businessName: field(formData, "businessName") || undefined,
  });
  if (!parsed.success) return { ok: false, error: zodError(parsed.error) };

  const userCount = await prisma.user.count();
  if (userCount > 0) {
    return { ok: false, error: "Registration is closed. Ask an admin for an account." };
  }

  const { hash } = await import("bcryptjs");
  const business = await prisma.business.create({
    data: {
      name: parsed.data.businessName || "My Showroom",
      description: "Auto-created showroom",
    },
  });

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hash(parsed.data.password, 10),
      role: "ADMIN",
      businessId: business.id,
    },
  });

  await createSession({
    id: user.id,
    name: user.name,
    email: user.email,
    role: "ADMIN",
    businessId: user.businessId,
  });
  redirect("/");
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/login");
}
