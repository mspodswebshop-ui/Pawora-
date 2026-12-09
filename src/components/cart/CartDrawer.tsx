"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { priceCart } from "@/lib/cart/pricing";
import { useCartItems } from "@/lib/cart/store";
import { cartDrawer, useCartDrawerOpen } from "@/lib/cart/ui-store";
import { CloseIcon } from "@/components/ui/icons";
import { CartLines } from "./CartLines";
import { CartSummary } from "./CartSummary";

export function CartDrawer() {
  const open = useCartDrawerOpen();
  const items = useCartItems();
  const totals = useMemo(() => priceCart(items), [items]);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cartDrawer.close();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      prevFocus?.focus();
    };
  }, [open]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={cartDrawer.close}
        className={`absolute inset-0 bg-navy/40 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Winkelmandje"
        tabIndex={-1}
        inert={!open}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-cream outline-none transition-transform duration-500 ease-[var(--ease-premium)] ${
          open ? "translate-x-0 shadow-2xl" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-navy/10 px-6 py-5">
          <h2 className="font-display text-2xl">Winkelmandje</h2>
          <button type="button" onClick={cartDrawer.close} aria-label="Winkelmandje sluiten" className="-mr-2 grid h-10 w-10 place-items-center rounded-full hover:bg-navy/5">
            <CloseIcon />
          </button>
        </div>

        {totals.lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <p className="font-display text-2xl">Je winkelmandje is leeg</p>
            <p className="mt-2 text-navy/65">Ontdek onze collectie voor je hond.</p>
            <Link href="/shop" onClick={cartDrawer.close} className="btn btn-primary mt-8">
              Bekijk de collectie
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              <CartLines lines={totals.lines} onNavigate={cartDrawer.close} compact />
            </div>
            <div className="space-y-4 border-t border-navy/10 px-6 py-6">
              <CartSummary totals={totals} />
              <Link href="/checkout" onClick={cartDrawer.close} className="btn btn-primary w-full">
                Afrekenen
              </Link>
              <Link href="/winkelmandje" onClick={cartDrawer.close} className="btn btn-outline w-full">
                Bekijk winkelmandje
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
