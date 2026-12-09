"use client";

import { MAX_QUANTITY } from "@/lib/cart/types";
import { MinusIcon, PlusIcon } from "./icons";

export function QuantityStepper({
  value,
  onChange,
  size = "md",
  label = "Aantal",
  min = 1,
}: {
  value: number;
  onChange: (n: number) => void;
  size?: "sm" | "md";
  label?: string;
  min?: number;
}) {
  const h = size === "sm" ? "h-9" : "h-12";
  const w = size === "sm" ? "w-9" : "w-12";
  return (
    <div role="group" aria-label={label} className={`inline-flex items-center rounded-full border border-navy/20 ${h}`}>
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Eén minder"
        className={`${w} ${h} grid place-items-center rounded-full transition hover:bg-navy/5 disabled:opacity-30`}
      >
        <MinusIcon width={16} height={16} />
      </button>
      <span aria-live="polite" className="min-w-8 text-center text-sm font-semibold tabular-nums">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label="Eén meer"
        className={`${w} ${h} grid place-items-center rounded-full transition hover:bg-navy/5 disabled:opacity-30`}
      >
        <PlusIcon width={16} height={16} />
      </button>
    </div>
  );
}
