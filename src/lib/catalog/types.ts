/** Alle prijzen worden in centen opgeslagen om afrondingsfouten te vermijden. */
export type Money = number;

export interface ProductImage {
  src: string;
  alt: string;
}

export interface VariantOption {
  /** Bijv. "Maat" of "Kleur" */
  name: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  /** Combinatie van optiewaarden, bijv. { Maat: "L" } */
  options: Record<string, string>;
  /** Optioneel afwijkende prijs voor deze variant. */
  price?: Money;
  /** SKU bij de leverancier – nodig voor de dropshipping-koppeling. */
  supplierSku?: string;
  /** CJdropshipping variant-id (vid). Nodig om automatisch bij CJ te bestellen. */
  cjVid?: string;
  /** Index in product.images die bij deze variant hoort (bv. de juiste kleur). */
  imageIndex?: number;
  available: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: CategorySlug;
  price: Money;
  shortDescription: string;
  description: string[];
  features: string[];
  images: ProductImage[];
  options: VariantOption[];
  variants: ProductVariant[];
  bestseller: boolean;
  /** Belangrijkste zoekterm voor SEO (paginatitel en beschrijving). */
  searchTerm: string;
  /** Herkomst van de productdata. "placeholder" = tijdelijke data. */
  source: { supplier: string; supplierProductId?: string };
}

export type CategorySlug = "onderweg" | "eten-drinken" | "verzorging";

export interface Category {
  slug: CategorySlug;
  name: string;
}
