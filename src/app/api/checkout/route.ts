import { NextResponse } from "next/server";
import { createOrder, updateOrder } from "@/lib/orders";
import { validateCheckout } from "@/lib/orders/validate";
import { getPaymentProvider } from "@/lib/payments";

/**
 * POST /api/checkout
 * 1. Valideert klantgegevens
 * 2. Herberekent prijzen op de server (client-prijzen worden nooit vertrouwd)
 * 3. Maakt een order aan en start een betaling bij de ingestelde provider
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Ongeldige aanvraag." }, { status: 400 });
  }

  const { data, errors } = validateCheckout(body);
  if (!data) return NextResponse.json({ errors }, { status: 422 });

  let order;
  try {
    order = await createOrder(data);
  } catch {
    return NextResponse.json({ errors: { items: "Je winkelmand bevat geen geldige producten." } }, { status: 422 });
  }

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  const provider = getPaymentProvider();
  try {
    const payment = await provider.createPayment(order, {
      returnUrl: `${origin}/checkout/bevestiging?order=${order.id}`,
      webhookUrl: `${origin}/api/webhooks/payment`,
    });
    await updateOrder(order.id, { payment: { provider: provider.id, reference: payment.reference } });
    return NextResponse.json({ orderId: order.id, checkoutUrl: payment.checkoutUrl });
  } catch (err) {
    console.error("[checkout] betaling starten mislukt", err);
    await updateOrder(order.id, { status: "cancelled" });
    return NextResponse.json(
      { error: "De betaling kon niet gestart worden. Probeer het later opnieuw." },
      { status: 502 },
    );
  }
}
