import { manualSupplier } from "./manual";
import type { SupplierAdapter } from "./types";

/** Registreer hier nieuwe leveranciersadapters. */
const adapters: Record<string, SupplierAdapter> = {
  manual: manualSupplier,
};

export function getSupplier(): SupplierAdapter {
  return adapters[process.env.SUPPLIER ?? "manual"] ?? manualSupplier;
}
