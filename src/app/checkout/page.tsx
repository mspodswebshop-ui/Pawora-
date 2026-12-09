import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";
import { isTestMode } from "@/lib/payments";

export const metadata: Metadata = {
  title: "Afrekenen",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <div className="container-page pb-24 pt-10 md:pt-16">
      <h1 className="font-display text-5xl md:text-6xl">Afrekenen</h1>
      <div className="mt-10"><CheckoutForm testMode={isTestMode()} /></div>
    </div>
  );
}
