"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import type { Category, Product } from "@/lib/catalog/types";
import { ProductCard } from "./ProductCard";

export const priceRanges = [
  { id: "tot-35", label: "Tot € 35", min: 0, max: 3500 },
  { id: "35-45", label: "€ 35 – € 45", min: 3500, max: 4500 },
  { id: "vanaf-45", label: "Vanaf € 45", min: 4500, max: Infinity },
] as const;

const sorts = [
  { id: "aanbevolen", label: "Aanbevolen" },
  { id: "prijs-op", label: "Prijs: laag naar hoog" },
  { id: "prijs-af", label: "Prijs: hoog naar laag" },
  { id: "naam", label: "Naam (A–Z)" },
] as const;

export function filterProducts(products: Product[], params: { categorie?: string | null; prijs?: string | null; sorteer?: string | null }) {
  const range = priceRanges.find((r) => r.id === params.prijs);
  const list = products.filter(
    (p) =>
      (!params.categorie || p.category === params.categorie) &&
      (!range || (p.price >= range.min && p.price < range.max)),
  );
  switch (params.sorteer) {
    case "prijs-op":
      return [...list].sort((a, b) => a.price - b.price);
    case "prijs-af":
      return [...list].sort((a, b) => b.price - a.price);
    case "naam":
      return [...list].sort((a, b) => a.name.localeCompare(b.name, "nl"));
    default:
      return list;
  }
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${
        active ? "border-navy bg-navy text-cream" : "border-navy/20 hover:border-navy"
      }`}
    >
      {children}
    </button>
  );
}

export function ShopBrowser({ products, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const categorie = searchParams.get("categorie");
  const prijs = searchParams.get("prijs");
  const sorteer = searchParams.get("sorteer") ?? "aanbevolen";

  const results = useMemo(() => filterProducts(products, { categorie, prijs, sorteer }), [products, categorie, prijs, sorteer]);

  function update(key: string, value: string | null) {
    const next = new URLSearchParams(searchParams.toString());
    if (value === null || value === "" || (key === "sorteer" && value === "aanbevolen")) next.delete(key);
    else next.set(key, value);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const hasFilters = !!categorie || !!prijs;

  return (
    <>
      <div className="sticky top-[4.5rem] z-30 -mx-5 border-b border-navy/10 bg-cream/95 px-5 py-4 backdrop-blur md:static md:mx-0 md:border-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="group" aria-label="Categorie" className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
            <Chip active={!categorie} onClick={() => update("categorie", null)}>Alles</Chip>
            {categories.map((c) => (
              <Chip key={c.slug} active={categorie === c.slug} onClick={() => update("categorie", c.slug)}>
                {c.name}
              </Chip>
            ))}
          </div>
          <div className="flex gap-3">
            <label className="flex-1 lg:flex-none">
              <span className="sr-only">Prijs</span>
              <select value={prijs ?? ""} onChange={(e) => update("prijs", e.target.value)} className="field !rounded-full !py-2.5 text-sm">
                <option value="">Alle prijzen</option>
                {priceRanges.map((r) => (
                  <option key={r.id} value={r.id}>{r.label}</option>
                ))}
              </select>
            </label>
            <label className="flex-1 lg:flex-none">
              <span className="sr-only">Sorteren</span>
              <select value={sorteer} onChange={(e) => update("sorteer", e.target.value)} className="field !rounded-full !py-2.5 text-sm">
                {sorts.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-sm text-navy/65">
        <p aria-live="polite">{results.length} {results.length === 1 ? "product" : "producten"}</p>
        {hasFilters && (
          <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="underline underline-offset-4 hover:text-navy">
            Filters wissen
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <div className="mt-10 rounded-[2rem] bg-navy/5 px-6 py-20 text-center">
          <p className="font-display text-2xl">Geen producten gevonden</p>
          <p className="mt-2 text-navy/65">Pas je filters aan om meer producten te zien.</p>
          <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="btn btn-primary mt-6">
            Filters wissen
          </button>
        </div>
      ) : (
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((p, i) => (
            <li key={p.id} className="animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
              <ProductCard product={p} priority={i < 3} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
