import { categories, products } from "@/data/products";
import type { CategorySlug, Product, ProductVariant } from "./types";

/**
 * Catalogus-toegangslaag.
 * De rest van de app leest producten uitsluitend via deze functies.
 * Bij koppeling met een dropshippingleverancier vervang je enkel de
 * implementatie hieronder (bv. door data uit de supplier-adapter of een database),
 * zonder pagina's of componenten aan te passen.
 */

export async function getProducts(): Promise<Product[]> {
  return products;
}

export async function getBestsellers(): Promise<Product[]> {
  return products.filter((p) => p.bestseller);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  return products.find((p) => p.slug === slug);
}

export function getProductByIdSync(id: string): Product | undefined {
  return products.find((p) => p.id === id);
}

export async function getCategories() {
  return categories;
}

export function getCategoryName(slug: CategorySlug): string {
  return categories.find((c) => c.slug === slug)?.name ?? slug;
}

export function variantPrice(product: Product, variant?: ProductVariant): number {
  return variant?.price ?? product.price;
}

export function variantLabel(variant?: ProductVariant): string {
  if (!variant) return "";
  return Object.values(variant.options).join(" · ");
}
