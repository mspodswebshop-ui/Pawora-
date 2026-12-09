import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Eenvoudige beveiliging voor /beheer met één wachtwoord (ADMIN_PASSWORD).
 * Na het inloggen wordt een ondertekende cookie gezet (geldig 30 dagen).
 */
const COOKIE = "pw_admin";

function sessionValue(): string | null {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return createHmac("sha256", pw).update("pawora-admin-session").digest("base64url");
}

export function adminConfigured(): boolean {
  return !!process.env.ADMIN_PASSWORD;
}

export async function isAdmin(): Promise<boolean> {
  const expected = sessionValue();
  if (!expected) return false;
  const given = (await cookies()).get(COOKIE)?.value ?? "";
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function login(password: string): Promise<boolean> {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return false;
  const a = Buffer.from(pw);
  const b = Buffer.from(password);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  (await cookies()).set(COOKIE, sessionValue()!, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/beheer",
    maxAge: 60 * 60 * 24 * 30,
  });
  return true;
}

export async function logout(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/beheer" });
}
