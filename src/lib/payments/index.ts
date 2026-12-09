import { mollieProvider } from "./mollie";
import { stripeProvider } from "./stripe";
import { testProvider } from "./test-provider";
import type { PaymentProvider } from "./types";

const providers: Record<string, PaymentProvider> = {
  test: testProvider,
  mollie: mollieProvider,
  stripe: stripeProvider,
};

export function getPaymentProvider(): PaymentProvider {
  const id = process.env.PAYMENT_PROVIDER ?? "test";
  return providers[id] ?? testProvider;
}

export const isTestMode = () => getPaymentProvider().id === "test";

/** true als er echt geld betaald wordt (geen testmodus en geen test-sleutels). */
export function paymentsAreLive(): boolean {
  const id = getPaymentProvider().id;
  if (id === "stripe") return (process.env.STRIPE_SECRET_KEY ?? "").startsWith("sk_live_");
  if (id === "mollie") return (process.env.MOLLIE_API_KEY ?? "").startsWith("live_");
  return false;
}
