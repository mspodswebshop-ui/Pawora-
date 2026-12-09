import type { Metadata } from "next";
import { CartPageView } from "@/components/cart/CartPageView";

export const metadata: Metadata = {
  title: "Winkelmandje",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <div className="container-page pb-24 pt-10 md:pt-16">
      <h1 className="font-display text-5xl md:text-6xl">Winkelmandje</h1>
      <div className="mt-10"><CartPageView /></div>
    </div>
  );
}
