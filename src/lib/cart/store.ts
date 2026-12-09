"use client";

import { useSyncExternalStore } from "react";
import { lineKey } from "./pricing";
import { MAX_QUANTITY, type CartItem } from "./types";

/**
 * Lichtgewicht winkelmand-store, bewaard in localStorage en
 * gesynchroniseerd tussen tabbladen.
 */
const STORAGE_KEY = "pawora.cart.v1";
const EMPTY: CartItem[] = [];

let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) {
      items = parsed.filter(
        (i): i is CartItem =>
          typeof i?.productId === "string" && typeof i?.variantId === "string" && Number.isFinite(i?.quantity),
      );
    }
  } catch {
    items = EMPTY;
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== STORAGE_KEY) return;
    loaded = false;
    load();
    emit();
  });
}

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: CartItem[]) {
  items = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* opslag niet beschikbaar (privévenster): mand werkt dan enkel in deze sessie */
  }
  emit();
}

const clamp = (n: number) => Math.max(1, Math.min(MAX_QUANTITY, Math.floor(n)));

export const cart = {
  add(productId: string, variantId: string, quantity = 1) {
    load();
    const key = lineKey({ productId, variantId });
    const existing = items.find((i) => lineKey(i) === key);
    commit(
      existing
        ? items.map((i) => (lineKey(i) === key ? { ...i, quantity: clamp(i.quantity + quantity) } : i))
        : [...items, { productId, variantId, quantity: clamp(quantity) }],
    );
  },
  setQuantity(key: string, quantity: number) {
    load();
    if (quantity < 1) return cart.remove(key);
    commit(items.map((i) => (lineKey(i) === key ? { ...i, quantity: clamp(quantity) } : i)));
  },
  remove(key: string) {
    load();
    commit(items.filter((i) => lineKey(i) !== key));
  },
  clear() {
    load();
    commit([]);
  },
};

function subscribe(listener: () => void) {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useCartItems(): CartItem[] {
  return useSyncExternalStore(
    subscribe,
    () => {
      load();
      return items;
    },
    () => EMPTY,
  );
}

/** true zodra de mand uit localStorage geladen is (voorkomt een flits van "leeg"). */
export function useCartHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
