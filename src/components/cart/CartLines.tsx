"use client";

import Link from "next/link";
import { cart } from "@/lib/cart/store";
import type { PricedLine } from "@/lib/cart/pricing";
import { formatPrice } from "@/lib/format";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { SmartImage } from "@/components/ui/SmartImage";

export function CartLines({ lines, onNavigate, compact = false }: { lines: PricedLine[]; onNavigate?: () => void; compact?: boolean }) {
  return (
    <ul className="divide-y divide-navy/10">
      {lines.map((line) => (
        <li key={line.key} className="flex gap-4 py-5">
          <Link
            href={`/shop/${line.product.slug}`}
            onClick={onNavigate}
            className={`relative shrink-0 overflow-hidden rounded-2xl bg-navy/5 ${compact ? "h-20 w-20" : "h-24 w-24 md:h-32 md:w-32"}`}
          >
            <SmartImage src={line.product.images[line.variant.imageIndex ?? 0].src} alt={line.product.images[line.variant.imageIndex ?? 0].alt} fill sizes="128px" className="object-cover" />
          </Link>
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/shop/${line.product.slug}`} onClick={onNavigate} className="font-semibold leading-snug hover:underline">
                  {line.product.name}
                </Link>
                {line.variantLabel && <p className="mt-0.5 text-sm text-navy/60">{line.variantLabel}</p>}
                <p className="mt-0.5 text-sm text-navy/60">{formatPrice(line.unitPrice)} per stuk</p>
              </div>
              <p className="shrink-0 font-semibold tabular-nums">{formatPrice(line.lineTotal)}</p>
            </div>
            <div className="mt-auto flex items-center justify-between pt-3">
              <QuantityStepper
                size="sm"
                value={line.item.quantity}
                onChange={(n) => cart.setQuantity(line.key, n)}
                label={`Aantal ${line.product.name}`}
              />
              <button
                type="button"
                onClick={() => cart.remove(line.key)}
                className="text-sm text-navy/60 underline-offset-4 transition hover:text-navy hover:underline"
              >
                Verwijderen
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
