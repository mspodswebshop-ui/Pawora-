import type { Order } from "@/lib/orders/types";

export type PaymentStatus = "open" | "paid" | "failed" | "canceled" | "expired";

export interface CreatePaymentResult {
  /** Referentie bij de betaalprovider. */
  reference: string;
  /** URL waar de klant naartoe gestuurd wordt om te betalen. */
  checkoutUrl: string;
}

/**
 * Contract voor elke betaalprovider (Mollie, Stripe, …).
 * Voeg een nieuwe provider toe door deze interface te implementeren
 * en ze te registreren in src/lib/payments/index.ts.
 */
export interface PaymentProvider {
  id: string;
  createPayment(order: Order, opts: { returnUrl: string; webhookUrl: string }): Promise<CreatePaymentResult>;
  getPaymentStatus(reference: string): Promise<PaymentStatus>;
}
