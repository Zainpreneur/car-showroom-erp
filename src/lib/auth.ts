import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import type { Role } from "@/lib/types";

const COOKIE_NAME = "showroom_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const configuredSecret = process.env.AUTH_SECRET;
if (!configuredSecret && process.env.NODE_ENV === "production") {
  throw new Error("AUTH_SECRET must be set in production");
}
const secret = configuredSecret ?? "dev-only-secret-change-me-in-production-1234567890";

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  businessId: string;
}

export interface SessionPayload extends SessionUser {
  expiresAt: number;
}

interface TokenPayload extends SessionUser {
  iat: number;
  exp: number;
}

function sign(data: string) {
  return createHmac("sha256", secret).update(data).digest("base64url");
}

function verify(token: string) {
  const [encoded, signature, ...rest] = token.split(".");
  if (!encoded || !signature || rest.length) return null;

  const expected = Buffer.from(sign(encoded));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TokenPayload;
    if (!payload.exp || payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function createSession(user: SessionUser) {
  const now = Math.floor(Date.now() / 1000);
  const payload: TokenPayload = {
    ...user,
    iat: now,
    exp: now + SESSION_DURATION_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const token = `${encoded}.${sign(encoded)}`;

  (await cookies()).set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export async function clearSession() {
  (await cookies()).delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = verify(token);
  if (!payload || !Number.isInteger(payload.id)) return null;

  // Re-check the user so deactivated accounts lose access immediately.
  const user = await prisma.user.findUnique({ where: { id: payload.id } });
  if (!user || !user.active || user.businessId !== payload.businessId) return null;

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role as Role,
    businessId: user.businessId,
    expiresAt: payload.exp * 1000,
  };
}

export async function requireUser(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export function canManageInventory(role: Role) {
  return role === "ADMIN" || role === "MANAGER";
}

export function canManagePeople(role: Role) {
  return role === "ADMIN";
}
