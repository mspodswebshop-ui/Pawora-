import type { PaymentProvider, PaymentStatus } from "./types";

/**
 * Mollie-integratie (populair in België en Nederland: Bancontact, iDEAL, kaarten).
 * Activeren: zet PAYMENT_PROVIDER=mollie en MOLLIE_API_KEY in je omgeving.
 * Documentatie: https://docs.mollie.com/reference/create-payment
 */
const API = "https://api.mollie.com/v2";

function key() {
  const k = process.env.MOLLIE_API_KEY;
  if (!k) throw new Error("MOLLIE_API_KEY ontbreekt");
  return k;
}

export const mollieProvider: PaymentProvider = {
  id: "mollie",
  async createPayment(order, { returnUrl, webhookUrl }) {
    const res = await fetch(`${API}/payments`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key()}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: { currency: "EUR", value: (order.total / 100).toFixed(2) },
        description: `PAWORA bestelling ${order.id}`,
        redirectUrl: returnUrl,
        webhookUrl,
        locale: order.customer.country === "NL" ? "nl_NL" : "nl_BE",
        metadata: { orderId: order.id },
      }),
    });
    if (!res.ok) throw new Error(`Mollie: ${res.status} ${await res.text()}`);
    const json = await res.json();
    return { reference: json.id, checkoutUrl: json._links.checkout.href };
  },
  async getPaymentStatus(reference) {
    const res = await fetch(`${API}/payments/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${key()}` },
    });
    if (!res.ok) throw new Error(`Mollie: ${res.status}`);
    const json = await res.json();
    return json.status as PaymentStatus;
  },
};
