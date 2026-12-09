import { NextResponse, after } from "next/server";
import { handlePaid } from "@/lib/fulfillment";
import { getOrderByPaymentReference, updateOrder } from "@/lib/orders";
import { getPaymentProvider } from "@/lib/payments";

/**
 * Webhook van de betaalprovider.
 * Mollie stuurt enkel een betaling-id; de status wordt daarom altijd
 * opnieuw bij de provider opgevraagd (nooit de body vertrouwen).
 * Na een geslaagde betaling start de automatische afhandeling (zie lib/fulfillment).
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const reference = form?.get("id");
  if (typeof reference !== "string") return NextResponse.json({ ok: false }, { status: 400 });

  const provider = getPaymentProvider();
  const status = await provider.getPaymentStatus(reference);

  const order = await getOrderByPaymentReference(reference);
  if (!order) return NextResponse.json({ ok: true });

  if (order.status === "pending_payment" && (status === "canceled" || status === "expired" || status === "failed")) {
    await updateOrder(order.id, { status: "cancelled" });
  }
  if (status === "paid" && order.status === "pending_payment") {
    // Snel antwoorden aan Mollie; mails en de CJ-bestelling worden daarna afgehandeld.
    after(() => handlePaid(order.id));
  }
  return NextResponse.json({ ok: true });
}
