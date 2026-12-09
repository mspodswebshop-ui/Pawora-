import { products } from "@/data/products";
import type { SupplierAdapter } from "./types";

/**
 * Standaardadapter zolang er geen leverancier gekoppeld is:
 * gebruikt de tijdelijke productdata en logt bestellingen zodat
 * ze handmatig bij een leverancier geplaatst kunnen worden.
 */
export const manualSupplier: SupplierAdapter = {
  id: "manual",
  async fetchProducts() {
    return products;
  },
  async placeOrder(order) {
    console.info("[supplier:manual] Bestelling handmatig doorsturen:", JSON.stringify(order, null, 2));
    return { supplierOrderId: `manual_${order.id}` };
  },
  async getTracking() {
    return null;
  },
};
