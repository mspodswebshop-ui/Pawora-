import { randomBytes } from "node:crypto";
import { priceCart } from "@/lib/cart/pricing";
import { ensureSchema, getSql } from "@/lib/db";
import type { CheckoutRequest, Order, OrderStatus } from "./types";

/**
 * Orderopslag.
 * Met DATABASE_URL worden bestellingen in Postgres (Neon) bewaard.
 * Zonder database (lokaal) worden ze tijdelijk in het geheugen gehouden.
 */
const store = globalThis as unknown as { __paworaOrders?: Map<string, Order> };
const memory = (store.__paworaOrders ??= new Map<string, Order>());

async function save(order: Order): Promise<void> {
  const sql = getSql();
  if (!sql) {
    memory.set(order.id, order);
    return;
  }
  await ensureSchema(sql);
  await sql`INSERT INTO orders (id, created_at, updated_at, status, email, payment_ref, supplier_order_id, data)
    VALUES (${order.id}, ${order.createdAt}, now(), ${order.status}, ${order.customer.email.toLowerCase()},
            ${order.payment?.reference ?? null}, ${order.supplier?.orderId ?? null}, ${JSON.stringify(order)}::jsonb)
    ON CONFLICT (id) DO UPDATE SET updated_at = now(), status = EXCLUDED.status, email = EXCLUDED.email,
      payment_ref = EXCLUDED.payment_ref, supplier_order_id = EXCLUDED.supplier_order_id, data = EXCLUDED.data`;
}

async function findOne(where: "id" | "payment_ref" | "supplier_order_id", value: string): Promise<Order | undefined> {
  const sql = getSql();
  if (!sql) {
    for (const o of memory.values()) {
      if (where === "id" && o.id === value) return o;
      if (where === "payment_ref" && o.payment?.reference === value) return o;
      if (where === "supplier_order_id" && o.supplier?.orderId === value) return o;
    }
    return undefined;
  }
  await ensureSchema(sql);
  const rows = (
    where === "id"
      ? await sql`SELECT data FROM orders WHERE id = ${value}`
      : where === "payment_ref"
        ? await sql`SELECT data FROM orders WHERE payment_ref = ${value}`
        : await sql`SELECT data FROM orders WHERE supplier_order_id = ${value}`
  ) as { data: Order }[];
  return rows[0]?.data;
}

export async function createOrder(req: CheckoutRequest): Promise<Order> {
  const priced = priceCart(req.items);
  if (priced.lines.length === 0) throw new Error("EMPTY_CART");
  const now = new Date().toISOString();
  const order: Order = {
    id: `PW-${randomBytes(4).toString("hex").toUpperCase()}`,
    createdAt: now,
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
    history: [{ status: "pending_payment", at: now }],
    emailsSent: [],
  };
  await save(order);
  return order;
}

export const getOrder = (id: string) => findOne("id", id);
export const getOrderByPaymentReference = (ref: string) => findOne("payment_ref", ref);
export const getOrderBySupplierOrderId = (id: string) => findOne("supplier_order_id", id);

/** Past een bestelling aan. Een statuswijziging wordt ook in de historiek bewaard. */
export async function updateOrder(id: string, patch: Partial<Order>): Promise<Order | undefined> {
  const current = await getOrder(id);
  if (!current) return undefined;
  const next: Order = { ...current, ...patch };
  if (patch.status && patch.status !== current.status) {
    next.history = [...(current.history ?? []), { status: patch.status, at: new Date().toISOString() }];
  }
  await save(next);
  return next;
}

export async function listOrders(limit = 100): Promise<Order[]> {
  const sql = getSql();
  if (!sql) return [...memory.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
  await ensureSchema(sql);
  const rows = (await sql`SELECT data FROM orders ORDER BY created_at DESC LIMIT ${limit}`) as { data: Order }[];
  return rows.map((r) => r.data);
}

/** Bestellingen die nog onderweg zijn en bij de leverancier opgevolgd moeten worden. */
export async function listOpenSupplierOrders(): Promise<Order[]> {
  const open: OrderStatus[] = ["sent_to_supplier", "shipped"];
  return (await listOrders(500)).filter((o) => open.includes(o.status) && o.supplier?.orderId);
}
