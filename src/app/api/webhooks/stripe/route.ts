import { NextResponse, after } from "next/server";
import { handlePaid } from "@/lib/fulfillment";
import { getOrder, getOrderByPaymentReference, updateOrder } from "@/lib/orders";
import { verifyStripeSignature } from "@/lib/payments/stripe";

/**
 * Webhook van Stripe. De handtekening wordt altijd gecontroleerd met STRIPE_WEBHOOK_SECRET.
 * Een betaalde Checkout-sessie start de automatische afhandeling (mails + CJ-bestelling).
 */
interface StripeEvent {
  type: string;
  data: { object: { id: string; client_reference_id?: string | null; payment_status?: string } };
}

export async function POST(request: Request) {
  const body = await request.text();
  if (!verifyStripeSignature(body, request.headers.get("stripe-signature"))) {
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(body) as StripeEvent;
  const session = event.data.object;
  const order =
    (session.client_reference_id && (await getOrder(session.client_reference_id))) ||
    (await getOrderByPaymentReference(session.id));
  if (!order) return NextResponse.json({ received: true });

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      if (session.payment_status === "paid" && order.status === "pending_payment") {
        after(() => handlePaid(order.id));
      }
      break;
    case "checkout.session.async_payment_failed":
    case "checkout.session.expired":
      if (order.status === "pending_payment") await updateOrder(order.id, { status: "cancelled" });
      break;
  }
  return NextResponse.json({ received: true });
}
