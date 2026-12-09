import { createHmac, timingSafeEqual } from "node:crypto";
import { site } from "@/config/site";

/**
 * Persoonlijke link naar de statuspagina van een bestelling.
 * De token is een HMAC van het bestelnummer, zodat niemand bestellingen van
 * anderen kan bekijken door nummers te raden.
 */
function secret(): string {
  return process.env.ORDER_LINK_SECRET ?? process.env.ADMIN_PASSWORD ?? "dev-only-secret";
}

export function orderToken(orderId: string): string {
  return createHmac("sha256", secret()).update(orderId).digest("base64url").slice(0, 22);
}

export function verifyOrderToken(orderId: string, token: string): boolean {
  const expected = Buffer.from(orderToken(orderId));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function orderStatusUrl(orderId: string): string {
  return `${site.url.replace(/\/$/, "")}${orderStatusPath(orderId)}`;
}

export function orderStatusPath(orderId: string): string {
  return `/bestelling?nr=${encodeURIComponent(orderId)}&t=${orderToken(orderId)}`;
}
