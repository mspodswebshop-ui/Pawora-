import type { CartTotals } from "@/lib/cart/pricing";
import { formatPrice } from "@/lib/format";

export function CartSummary({ totals }: { totals: CartTotals }) {
  return (
    <div className="space-y-3 text-[0.95rem]">
      <div className="flex justify-between">
        <span className="text-navy/70">Subtotaal</span>
        <span className="tabular-nums">{formatPrice(totals.subtotal)}</span>
      </div>
      <div className="flex justify-between">
        <span className="text-navy/70">Verzending</span>
        <span className="tabular-nums">{totals.shipping === 0 ? "Gratis" : formatPrice(totals.shipping)}</span>
      </div>
      {totals.remainingForFreeShipping !== null && (
        <p className="rounded-xl bg-navy/5 px-3 py-2 text-sm text-navy/75">
          Nog {formatPrice(totals.remainingForFreeShipping)} tot gratis verzending.
        </p>
      )}
      <div className="flex justify-between border-t border-navy/10 pt-4 text-lg font-semibold">
        <span>Totaal</span>
        <span className="tabular-nums">{formatPrice(totals.total)}</span>
      </div>
      <p className="text-xs text-navy/55">Prijzen incl. btw.</p>
    </div>
  );
}
