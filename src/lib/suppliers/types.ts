import type { Product } from "@/lib/catalog/types";
import type { Order } from "@/lib/orders/types";

/**
 * Contract voor een dropshippingleverancier (bv. CJdropshipping, Spocket,
 * BigBuy, of een eigen leverancier met API/CSV).
 *
 * Flow:
 *  1. fetchProducts()  → catalogus synchroniseren (namen, prijzen, varianten, SKU's, foto's)
 *  2. placeOrder()     → na een geslaagde betaling de bestelling doorsturen
 *  3. getTracking()    → track & trace ophalen voor de klant
 */
export interface SupplierAdapter {
  id: string;
  fetchProducts(): Promise<Product[]>;
  placeOrder(order: Order): Promise<{ supplierOrderId: string }>;
  getTracking(supplierOrderId: string): Promise<{ carrier: string; trackingCode: string; url?: string } | null>;
}
