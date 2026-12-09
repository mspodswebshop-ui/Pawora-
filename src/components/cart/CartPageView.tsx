"use client";

import Link from "next/link";
import { useMemo } from "react";
import { priceCart } from "@/lib/cart/pricing";
import { useCartHydrated, useCartItems } from "@/lib/cart/store";
import { CartLines } from "./CartLines";
import { CartSummary } from "./CartSummary";

export function CartPageView() {
  const items = useCartItems();
  const hydrated = useCartHydrated();
  const totals = useMemo(() => priceCart(items), [items]);

  if (!hydrated) return <div className="h-64 animate-pulse rounded-[2rem] bg-navy/5" aria-label="Winkelmandje laden" />;

  if (totals.lines.length === 0) {
    return (
      <div className="rounded-[2rem] bg-navy/5 px-6 py-20 text-center">
        <p className="font-display text-3xl">Je winkelmandje is leeg</p>
        <p className="mt-3 text-navy/65">Ontdek accessoires voor je hond in onze collectie.</p>
        <Link href="/shop" className="btn btn-primary mt-8">Bekijk de collectie</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-7">
        <CartLines lines={totals.lines} />
      </div>
      <aside className="lg:col-span-5">
        <div className="rounded-[2rem] bg-white/50 p-6 ring-1 ring-navy/[0.06] md:p-8 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl">Overzicht</h2>
          <div className="mt-6"><CartSummary totals={totals} /></div>
          <Link href="/checkout" className="btn btn-primary mt-8 w-full">Afrekenen</Link>
          <Link href="/shop" className="btn btn-outline mt-3 w-full">Verder winkelen</Link>
        </div>
      </aside>
    </div>
  );
}
