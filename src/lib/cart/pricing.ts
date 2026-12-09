import { shipping } from "@/config/site";
import { getProductByIdSync, variantLabel, variantPrice } from "@/lib/catalog";
import type { Product, ProductVariant } from "@/lib/catalog/types";
import { MAX_QUANTITY, type CartItem } from "./types";

export interface PricedLine {
  key: string;
  item: CartItem;
  product: Product;
  variant: ProductVariant;
  variantLabel: string;
  unitPrice: number;
  lineTotal: number;
}

export interface CartTotals {
  lines: PricedLine[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  total: number;
  /** Bedrag dat nog ontbreekt voor gratis verzending (null = niet van toepassing). */
  remainingForFreeShipping: number | null;
}

export const lineKey = (i: Pick<CartItem, "productId" | "variantId">) => `${i.productId}::${i.variantId}`;

/**
 * Berekent de winkelmand op basis van de catalogus.
 * Wordt zowel in de browser als op de server (checkout-API) gebruikt,
 * zodat prijzen nooit vanuit de client vertrouwd hoeven te worden.
 */
export function priceCart(items: CartItem[]): CartTotals {
  const lines: PricedLine[] = [];
  for (const item of items) {
    const product = getProductByIdSync(item.productId);
    const variant = product?.variants.find((v) => v.id === item.variantId);
    if (!product || !variant || !variant.available) continue;
    const quantity = Math.max(1, Math.min(MAX_QUANTITY, Math.floor(item.quantity)));
    const unitPrice = variantPrice(product, variant);
    lines.push({
      key: lineKey(item),
      item: { ...item, quantity },
      product,
      variant,
      variantLabel: variantLabel(variant),
      unitPrice,
      lineTotal: unitPrice * quantity,
    });
  }
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const itemCount = lines.reduce((s, l) => s + l.item.quantity, 0);
  const free = shipping.freeFrom !== null && subtotal >= shipping.freeFrom;
  const shippingCost = itemCount === 0 || free ? 0 : shipping.standardCost;
  return {
    lines,
    itemCount,
    subtotal,
    shipping: shippingCost,
    total: subtotal + shippingCost,
    remainingForFreeShipping:
      shipping.freeFrom === null || itemCount === 0 || free ? null : shipping.freeFrom - subtotal,
  };
}
