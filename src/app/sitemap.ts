import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getProducts } from "@/lib/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/shop", "/over-ons", "/contact", "/veelgestelde-vragen", "/verzendbeleid", "/retourbeleid", "/privacybeleid", "/algemene-voorwaarden"];
  const products = await getProducts();
  return [
    ...pages.map((p) => ({ url: `${site.url}${p}`, priority: p === "" ? 1 : 0.6 })),
    ...products.map((p) => ({ url: `${site.url}/shop/${p.slug}`, priority: 0.8 })),
  ];
}
