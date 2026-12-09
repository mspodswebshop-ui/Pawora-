"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/catalog/types";
import { cart } from "@/lib/cart/store";
import { cartDrawer } from "@/lib/cart/ui-store";
import { formatPrice } from "@/lib/format";
import { CheckIcon } from "@/components/ui/icons";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { useProductView } from "./ProductView";

export function ProductPurchase({ product }: { product: Product }) {
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const first = product.variants.find((v) => v.available) ?? product.variants[0];
    return { ...first.options };
  });
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const { setActive } = useProductView();

  function select(optionName: string, value: string) {
    const next = { ...selected, [optionName]: value };
    setSelected(next);
    const match = product.variants.find((v) => Object.entries(next).every(([k, val]) => v.options[k] === val));
    if (match?.imageIndex !== undefined) setActive(match.imageIndex);
  }

  const variant = useMemo(
    () => product.variants.find((v) => Object.entries(selected).every(([k, val]) => v.options[k] === val)),
    [product.variants, selected],
  );
  const price = variant?.price ?? product.price;
  const available = !!variant?.available;

  function addToCart() {
    if (!variant || !available) return;
    cart.add(product.id, variant.id, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    cartDrawer.open();
  }

  return (
    <div>
      <p className="text-2xl font-semibold tabular-nums">{formatPrice(price * quantity)}</p>
      {quantity > 1 && <p className="mt-1 text-sm text-navy/60">{formatPrice(price)} per stuk</p>}
      <p className="mt-1 text-sm text-navy/55">Incl. btw</p>

      {product.options.map((option) => (
        <fieldset key={option.name} className="mt-8">
          <legend className="text-sm font-semibold">
            {option.name}: <span className="font-normal text-navy/70">{selected[option.name]}</span>
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {option.values.map((value) => {
              const isSelected = selected[option.name] === value;
              return (
                <label
                  key={value}
                  className={`cursor-pointer rounded-full border px-5 py-2.5 text-sm font-medium transition has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${
                    isSelected ? "border-navy bg-navy text-cream" : "border-navy/20 hover:border-navy"
                  }`}
                >
                  <input
                    type="radio"
                    name={option.name}
                    value={value}
                    checked={isSelected}
                    onChange={() => select(option.name, value)}
                    className="sr-only"
                  />
                  {value}
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <QuantityStepper value={quantity} onChange={(n) => setQuantity(Math.max(1, n))} />
        <button type="button" onClick={addToCart} disabled={!available} className="btn btn-primary flex-1">
          {added ? (
            <>
              <CheckIcon width={18} height={18} /> Toegevoegd
            </>
          ) : available ? (
            "In winkelmandje"
          ) : (
            "Niet beschikbaar"
          )}
        </button>
      </div>
    </div>
  );
}
