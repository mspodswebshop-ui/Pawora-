"use client";

import { useSyncExternalStore } from "react";

/** Open/dicht-status van de winkelmand-lade. */
let open = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

export const cartDrawer = {
  open() {
    open = true;
    emit();
  },
  close() {
    open = false;
    emit();
  },
};

export function useCartDrawerOpen() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => open,
    () => false,
  );
}
