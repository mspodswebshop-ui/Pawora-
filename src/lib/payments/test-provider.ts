import type { PaymentProvider } from "./types";

/**
 * Testprovider voor ontwikkeling: er wordt NIET betaald.
 * De klant wordt meteen naar de bevestigingspagina gestuurd,
 * die duidelijk vermeldt dat de winkel in testmodus staat.
 */
export const testProvider: PaymentProvider = {
  id: "test",
  async createPayment(order, { returnUrl }) {
    return { reference: `test_${order.id}`, checkoutUrl: returnUrl };
  },
  async getPaymentStatus() {
    return "open";
  },
};
