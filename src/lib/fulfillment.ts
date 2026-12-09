import { sendEmail, shopNotifyAddress } from "@/lib/email/send";
import {
  newOrderNotificationEmail,
  orderConfirmationEmail,
  orderDeliveredEmail,
  orderProcessingEmail,
  orderShippedEmail,
  supplierProblemEmail,
} from "@/lib/email/templates";
import { getOrder, updateOrder } from "@/lib/orders";
import type { Order, Shipment } from "@/lib/orders/types";
import { paymentsAreLive } from "@/lib/payments";
import { getSupplier } from "@/lib/suppliers";
import type { SupplierStatus } from "@/lib/suppliers/types";

/**
 * Automatische afhandeling van een bestelling:
 *
 *   betaald ──► bevestigingsmail + melding winkel ──► bestelling naar leverancier (CJ)
 *          ──► "in behandeling"-mail ──► (webhook/sync) verzonden + track & trace-mail
 *          ──► (webhook/sync) bezorgd-mail
 *
 * Alle stappen zijn idempotent: een webhook die twee keer binnenkomt stuurt geen dubbele mails.
 */

async function sendOnce(order: Order, key: string, to: string | undefined, build: () => ReturnType<typeof orderConfirmationEmail>) {
  if (!to || order.emailsSent?.includes(key)) return order;
  const sent = await sendEmail(to, build());
  if (!sent) return order;
  return (await updateOrder(order.id, { emailsSent: [...(order.emailsSent ?? []), key] })) ?? order;
}

/** Wordt aangeroepen zodra de betaalprovider meldt dat de betaling gelukt is. */
export async function handlePaid(orderId: string): Promise<void> {
  let order = await getOrder(orderId);
  if (!order || order.status !== "pending_payment") return;
  order = (await updateOrder(order.id, { status: "paid" }))!;
  order = await sendOnce(order, "confirmation", order.customer.email, () => orderConfirmationEmail(order!));
  order = await sendOnce(order, "shop-new-order", shopNotifyAddress(), () => newOrderNotificationEmail(order!));
  // Testbetalingen worden nooit automatisch bij de leverancier besteld (anders betaal je echt bij CJ).
  if (!paymentsAreLive() && getSupplier().automatic) {
    await updateOrder(order.id, {
      supplier: { name: getSupplier().id, error: "Testbetaling: niet automatisch naar de leverancier gestuurd. Gebruik de knop om het toch te doen." },
    });
    return;
  }
  await forwardToSupplier(order.id);
}

/** Plaatst de bestelling bij de leverancier. Kan ook vanuit /beheer opnieuw geprobeerd worden. */
export async function forwardToSupplier(orderId: string): Promise<{ ok: boolean; error?: string }> {
  let order = await getOrder(orderId);
  if (!order) return { ok: false, error: "Bestelling niet gevonden" };
  if (order.status !== "paid") return { ok: false, error: `Status is ${order.status}` };
  const supplier = getSupplier();
  try {
    const { supplierOrderId, raw } = await supplier.placeOrder(order);
    order = (await updateOrder(order.id, {
      status: "sent_to_supplier",
      supplier: { name: supplier.id, orderId: supplierOrderId, status: raw, lastSyncAt: new Date().toISOString() },
    }))!;
    if (supplier.automatic) {
      await sendOnce(order, "processing", order.customer.email, () => orderProcessingEmail(order!));
    }
    return { ok: true };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    console.error(`[fulfillment] ${order.id} doorsturen naar ${supplier.id} mislukt: ${error}`);
    order = (await updateOrder(order.id, { supplier: { ...(order.supplier ?? { name: supplier.id }), error } }))!;
    await sendOnce(order, `problem:${error.slice(0, 40)}`, shopNotifyAddress(), () => supplierProblemEmail(order!, error));
    return { ok: false, error };
  }
}

/** Verwerkt een nieuwe status van de leverancier (uit een webhook of een synchronisatie). */
export async function applySupplierStatus(orderId: string, s: SupplierStatus): Promise<Order | undefined> {
  let order = await getOrder(orderId);
  if (!order) return undefined;
  const supplier = { ...(order.supplier ?? { name: "cj" }), status: s.raw, error: undefined, lastSyncAt: new Date().toISOString() };
  const shipment: Shipment | undefined =
    s.trackingCode
      ? { carrier: s.carrier ?? "Vervoerder", trackingCode: s.trackingCode, trackingUrl: s.trackingUrl ?? "" }
      : order.shipment;

  if (s.state === "cancelled" && order.status !== "cancelled") {
    order = (await updateOrder(order.id, { supplier }))!;
    await sendOnce(order, "problem:cancelled", shopNotifyAddress(), () =>
      supplierProblemEmail(order!, "De leverancier heeft deze bestelling geannuleerd. Neem contact op met de klant."),
    );
    return order;
  }

  // Verzonden: alleen als er een trackingcode is, anders kunnen we de klant niets sturen.
  if ((s.state === "shipped" || s.state === "delivered") && shipment && (order.status === "sent_to_supplier" || order.status === "paid")) {
    order = (await updateOrder(order.id, { status: "shipped", shipment, supplier }))!;
    order = await sendOnce(order, "shipped", order.customer.email, () => orderShippedEmail(order!, shipment));
  }

  if (s.state === "delivered" && order.status === "shipped") {
    order = (await updateOrder(order.id, { status: "delivered", supplier, shipment }))!;
    order = await sendOnce(order, "delivered", order.customer.email, () => orderDeliveredEmail(order!));
    return order;
  }

  return (await updateOrder(order.id, { supplier, shipment })) ?? order;
}

/** Vraagt de actuele status op bij de leverancier (voor bestellingen waarvan een webhook gemist werd). */
export async function syncWithSupplier(orderId: string): Promise<Order | undefined> {
  const order = await getOrder(orderId);
  if (!order?.supplier?.orderId || !["sent_to_supplier", "shipped"].includes(order.status)) return order;
  const supplier = getSupplier();
  try {
    const status = await supplier.getStatus(order.supplier.orderId);
    if (!status) return order;
    return await applySupplierStatus(order.id, status);
  } catch (err) {
    console.error(`[fulfillment] sync ${order.id} mislukt`, err);
    return order;
  }
}

const SYNC_EVERY = 30 * 60 * 1000;

/** Synchroniseert alleen als de laatste update bij de leverancier langer dan 30 minuten geleden is. */
export async function syncIfStale(order: Order): Promise<Order> {
  if (!["sent_to_supplier", "shipped"].includes(order.status)) return order;
  const last = order.supplier?.lastSyncAt ? Date.parse(order.supplier.lastSyncAt) : 0;
  if (Date.now() - last < SYNC_EVERY) return order;
  return (await syncWithSupplier(order.id)) ?? order;
}
