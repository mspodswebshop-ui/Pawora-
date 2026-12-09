import { products } from "@/data/products";
import type { SupplierAdapter } from "./types";

/**
 * Standaardadapter zolang er geen leverancier gekoppeld is:
 * de bestelling wordt gelogd en verschijnt in /beheer om handmatig te plaatsen.
 */
export const manualSupplier: SupplierAdapter = {
  id: "manual",
  automatic: false,
  async fetchProducts() {
    return products;
  },
  async placeOrder(order) {
    console.info(`[supplier:manual] Bestelling ${order.id} handmatig plaatsen bij de leverancier.`);
    return { supplierOrderId: `manual_${order.id}` };
  },
  async getStatus() {
    return null;
  },
};
