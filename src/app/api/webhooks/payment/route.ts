import { NextResponse } from "next/server";
import { getOrderByPaymentReference, updateOrder } from "@/lib/orders";
import { getPaymentProvider } from "@/lib/payments";
import { getSupplier } from "@/lib/suppliers";

/**
 * Webhook van de betaalprovider.
 * Mollie stuurt enkel een betaling-id; de status wordt daarom altijd
 * opnieuw bij de provider opgevraagd (nooit de body vertrouwen).
 * Na een geslaagde betaling wordt de bestelling naar de leverancier gestuurd.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const reference = form?.get("id");
  if (typeof reference !== "string") return NextResponse.json({ ok: false }, { status: 400 });

  const provider = getPaymentProvider();
  const status = await provider.getPaymentStatus(reference);

  const order = getOrderByPaymentReference(reference);
  if (order && (status === "canceled" || status === "expired" || status === "failed")) {
    updateOrder(order.id, { status: "cancelled" });
  }
  if (order && status === "paid" && order.status === "pending_payment") {
    updateOrder(order.id, { status: "paid" });
    const { supplierOrderId } = await getSupplier().placeOrder(order);
    updateOrder(order.id, { status: "sent_to_supplier" });
    console.info(`[webhook] ${order.id} doorgestuurd naar leverancier (${supplierOrderId})`);
  }
  return NextResponse.json({ ok: true });
}
