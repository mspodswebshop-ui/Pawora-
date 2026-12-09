import { randomBytes } from "node:crypto";
import { priceCart } from "@/lib/cart/pricing";
import type { CheckoutRequest, Order } from "./types";

/**
 * Orderopslag.
 * TODO bij livegang: vervang deze in-memory opslag door een database
 * (bv. Postgres). In-memory data verdwijnt bij een herstart van de server.
 */
const store = globalThis as unknown as { __paworaOrders?: Map<string, Order> };
const orders = (store.__paworaOrders ??= new Map<string, Order>());

export function createOrder(req: CheckoutRequest): Order {
  const priced = priceCart(req.items);
  if (priced.lines.length === 0) throw new Error("EMPTY_CART");
  const order: Order = {
    id: `PW-${randomBytes(4).toString("hex").toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "pending_payment",
    customer: req.customer,
    lines: priced.lines.map((l) => ({
      productId: l.product.id,
      variantId: l.variant.id,
      supplierSku: l.variant.supplierSku,
      name: l.product.name,
      variant: l.variantLabel,
      quantity: l.item.quantity,
      unitPrice: l.unitPrice,
    })),
    subtotal: priced.subtotal,
    shipping: priced.shipping,
    total: priced.total,
    currency: "EUR",
  };
  orders.set(order.id, order);
  return order;
}

export function getOrder(id: string): Order | undefined {
  return orders.get(id);
}

export function updateOrder(id: string, patch: Partial<Order>): Order | undefined {
  const current = orders.get(id);
  if (!current) return undefined;
  const next = { ...current, ...patch };
  orders.set(id, next);
  return next;
}

export function getOrderByPaymentReference(reference: string): Order | undefined {
  for (const order of orders.values()) if (order.payment?.reference === reference) return order;
  return undefined;
}
