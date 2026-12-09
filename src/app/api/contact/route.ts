import { NextResponse } from "next/server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/contact
 * TODO bij livegang: verstuur het bericht via een e-maildienst
 * (bv. Resend, Postmark of SMTP). Nu wordt het enkel server-side gelogd.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name ?? "").trim().slice(0, 120);
  const email = String(body.email ?? "").trim().slice(0, 200);
  const message = String(body.message ?? "").trim().slice(0, 5000);
  // Honeypot tegen spam-bots
  if (body.website) return NextResponse.json({ ok: true });

  const errors: Record<string, string> = {};
  if (!name) errors.name = "Vul je naam in.";
  if (!EMAIL.test(email)) errors.email = "Vul een geldig e-mailadres in.";
  if (message.length < 10) errors.message = "Je bericht is te kort.";
  if (Object.keys(errors).length) return NextResponse.json({ errors }, { status: 422 });

  console.info("[contact] nieuw bericht", { name, email, message });
  return NextResponse.json({ ok: true });
}
