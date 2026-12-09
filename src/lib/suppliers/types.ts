import type { Product } from "@/lib/catalog/types";
import type { Order } from "@/lib/orders/types";

/** Status van een bestelling zoals de winkel die toont, vertaald vanuit de leverancier. */
export type SupplierState = "processing" | "shipped" | "delivered" | "cancelled";

export interface SupplierStatus {
  state: SupplierState;
  /** Ruwe status van de leverancier (bv. CJ "UNSHIPPED"). */
  raw: string;
  carrier?: string;
  trackingCode?: string;
  trackingUrl?: string;
}

/**
 * Contract voor een dropshippingleverancier (bv. CJdropshipping).
 *
 * Flow:
 *  1. placeOrder()  → na een geslaagde betaling de bestelling doorsturen
 *  2. getStatus()   → status en track & trace ophalen (naast eventuele webhooks)
 */
export interface SupplierAdapter {
  id: string;
  /** true als deze leverancier bestellingen automatisch kan plaatsen. */
  automatic: boolean;
  fetchProducts(): Promise<Product[]>;
  placeOrder(order: Order): Promise<{ supplierOrderId: string; raw?: string }>;
  getStatus(supplierOrderId: string): Promise<SupplierStatus | null>;
}
