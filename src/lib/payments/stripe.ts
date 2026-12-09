import { createHmac, timingSafeEqual } from "node:crypto";
import { site } from "@/config/site";
import { getProductByIdSync } from "@/lib/catalog";
import type { PaymentProvider, PaymentStatus } from "./types";

/**
 * Stripe-integratie via Stripe Checkout (Bancontact, iDEAL en kaarten).
 * Activeren: PAYMENT_PROVIDER=stripe, STRIPE_SECRET_KEY en STRIPE_WEBHOOK_SECRET.
 * Webhook-URL in het Stripe-dashboard: https://<jouw-site>/api/webhooks/stripe
 * met de events checkout.session.completed, checkout.session.async_payment_succeeded,
 * checkout.session.async_payment_failed en checkout.session.expired.
 * Documentatie: https://docs.stripe.com/api/checkout/sessions/create
 */
const API = "https://api.stripe.com/v1";

function key() {
  const k = process.env.STRIPE_SECRET_KEY;
  if (!k) throw new Error("STRIPE_SECRET_KEY ontbreekt");
  return k;
}

const abs = (path: string) => (path.startsWith("http") ? path : `${site.url.replace(/\/$/, "")}${path}`);

/** Stripe verwacht form-encoded parameters met geneste sleutels zoals line_items[0][quantity]. */
function form(params: Record<string, string | number | undefined>): string {
  const body = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) body.append(k, String(v));
  return body.toString();
}

async function stripe<T>(method: "GET" | "POST", path: string, params?: Record<string, string | number | undefined>): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key()}`,
      ...(params ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: params ? form(params) : undefined,
    cache: "no-store",
  });
  const json = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`Stripe: ${res.status} ${json?.error?.message ?? ""}`);
  return json as T;
}

interface Session {
  id: string;
  url: string | null;
  status: "open" | "complete" | "expired";
  payment_status: "paid" | "unpaid" | "no_payment_required";
  client_reference_id: string | null;
}

export const stripeProvider: PaymentProvider = {
  id: "stripe",
  async createPayment(order, { returnUrl }) {
    const p: Record<string, string | number | undefined> = {
      mode: "payment",
      success_url: returnUrl,
      cancel_url: abs("/checkout"),
      client_reference_id: order.id,
      customer_email: order.customer.email,
      locale: "nl",
      "metadata[orderId]": order.id,
      "payment_intent_data[metadata][orderId]": order.id,
      "payment_intent_data[description]": `PAWORA bestelling ${order.id}`,
      "payment_method_types[0]": "card",
      "payment_method_types[1]": "bancontact",
      "payment_method_types[2]": "ideal",
    };
    order.lines.forEach((l, i) => {
      const product = getProductByIdSync(l.productId);
      const image = product?.images[0]?.src;
      p[`line_items[${i}][quantity]`] = l.quantity;
      p[`line_items[${i}][price_data][currency]`] = "eur";
      p[`line_items[${i}][price_data][unit_amount]`] = l.unitPrice;
      p[`line_items[${i}][price_data][product_data][name]`] = l.variant ? `${l.name} – ${l.variant}` : l.name;
      if (image) p[`line_items[${i}][price_data][product_data][images][0]`] = abs(image);
    });
    p["shipping_options[0][shipping_rate_data][type]"] = "fixed_amount";
    p["shipping_options[0][shipping_rate_data][display_name]"] = order.shipping === 0 ? "Gratis verzending" : "Verzending";
    p["shipping_options[0][shipping_rate_data][fixed_amount][amount]"] = order.shipping;
    p["shipping_options[0][shipping_rate_data][fixed_amount][currency]"] = "eur";

    const session = await stripe<Session>("POST", "/checkout/sessions", p);
    if (!session.url) throw new Error("Stripe gaf geen betaal-URL terug");
    return { reference: session.id, checkoutUrl: session.url };
  },

  async getPaymentStatus(reference): Promise<PaymentStatus> {
    const s = await stripe<Session>("GET", `/checkout/sessions/${encodeURIComponent(reference)}`);
    if (s.payment_status === "paid" || s.payment_status === "no_payment_required") return "paid";
    if (s.status === "expired") return "expired";
    return "open";
  },
};

/**
 * Controleert de Stripe-Signature header (HMAC-SHA256 over "timestamp.body").
 * Zie https://docs.stripe.com/webhooks#verify-manually
 */
export function verifyStripeSignature(body: string, header: string | null, toleranceSec = 300): boolean {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !header) return false;
  const parts = header.split(",").map((x) => x.split("=") as [string, string]);
  const t = parts.find(([k]) => k === "t")?.[1];
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !sigs.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > toleranceSec) return false;
  const expected = Buffer.from(createHmac("sha256", secret).update(`${t}.${body}`, "utf8").digest("hex"));
  return sigs.some((s) => {
    const given = Buffer.from(s);
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}
