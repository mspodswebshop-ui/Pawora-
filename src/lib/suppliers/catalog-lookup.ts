import { products } from "@/data/products";
import type { ProductVariant } from "@/lib/catalog/types";

export { products };

export function getVariantById(productId: string, variantId: string): ProductVariant | undefined {
  return products.find((p) => p.id === productId)?.variants.find((v) => v.id === variantId);
}
