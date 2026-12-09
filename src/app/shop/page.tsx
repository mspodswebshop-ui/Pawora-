import type { Metadata } from "next";
import { Suspense } from "react";
import { getCategories, getProducts } from "@/lib/catalog";
import { ProductCard } from "@/components/product/ProductCard";
import { ShopBrowser } from "@/components/product/ShopBrowser";

export const metadata: Metadata = {
  title: "Shop",
  description: "Bekijk de volledige PAWORA-collectie: premium accessoires voor honden voor onderweg, aan tafel, in huis en voor de verzorging.",
  alternates: { canonical: "/shop" },
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <div className="container-page pb-24 pt-10 md:pt-16">
      <header className="max-w-2xl">
        <p className="eyebrow">Shop</p>
        <h1 className="mt-3 font-display text-5xl md:text-6xl">De collectie</h1>
        <p className="mt-4 text-lg text-navy/70">Premium accessoires voor elk moment met je hond.</p>
      </header>
      <div className="mt-10">
        <Suspense
          fallback={
            <ul className="mt-24 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <li key={p.id}><ProductCard product={p} /></li>
              ))}
            </ul>
          }
        >
          <ShopBrowser products={products} categories={categories} />
        </Suspense>
      </div>
    </div>
  );
}
