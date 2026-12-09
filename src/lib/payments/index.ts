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
