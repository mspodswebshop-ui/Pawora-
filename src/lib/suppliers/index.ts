import { cjSupplier } from "./cj";
import { manualSupplier } from "./manual";
import type { SupplierAdapter } from "./types";

/**
 * Actieve leverancier. Automatisch CJdropshipping zodra CJ_API_KEY ingesteld is,
 * of expliciet via SUPPLIER=cj / SUPPLIER=manual.
 */
const adapters: Record<string, SupplierAdapter> = {
  manual: manualSupplier,
  cj: cjSupplier,
};

export function getSupplier(): SupplierAdapter {
  const id = process.env.SUPPLIER ?? (process.env.CJ_API_KEY ? "cj" : "manual");
  return adapters[id] ?? manualSupplier;
}
