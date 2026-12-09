import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { after } from "next/server";
import { handlePaid } from "@/lib/fulfillment";
import { orderStatusPath } from "@/lib/orders/link";
import { shipping } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { getOrder } from "@/lib/orders";
import { getPaymentProvider } from "@/lib/payments";
import { ClearCart } from "@/components/checkout/ClearCart";

export const metadata: Metadata = {
  title: "Bestelling",
  robots: { index: false, follow: false },
};

async function Confirmation({ searchParams }: { searchParams: PageProps<"/checkout/bevestiging">["searchParams"] }) {
  const { order: orderParam } = await searchParams;
  const orderId = typeof orderParam === "string" ? orderParam : "";
  const order = orderId ? await getOrder(orderId) : undefined;

  if (!order) {
    return (
      <div className="text-center">
        <h1 className="font-display text-4xl md:text-5xl">Bestelling niet gevonden</h1>
        <p className="mt-4 text-navy/70">We konden deze bestelling niet terugvinden. Neem contact op als je vragen hebt.</p>
        <Link href="/contact" className="btn btn-primary mt-8">Contact</Link>
      </div>
    );
  }

  const provider = getPaymentProvider();
  const testMode = provider.id === "test";
  const status = testMode || !order.payment ? "test" : await provider.getPaymentStatus(order.payment.reference);
  // Vangnet: als de webhook van de betaalprovider nog niet binnen is, start de afhandeling hier.
  if (status === "paid" && order.status === "pending_payment") after(() => handlePaid(order.id));
  const failed = status === "failed" || status === "canceled" || status === "expired";

  if (failed) {
    return (
      <div className="text-center">
        <h1 className="font-display text-4xl md:text-5xl">Betaling niet voltooid</h1>
        <p className="mt-4 text-navy/70">Je betaling is niet gelukt of werd geannuleerd. Je winkelmandje is bewaard.</p>
        <Link href="/checkout" className="btn btn-primary mt-8">Opnieuw proberen</Link>
      </div>
    );
  }

  return (
    <div>
      <ClearCart />
      <div className="text-center">
        <p className="eyebrow">Bestelnummer {order.id}</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl">Bedankt voor je bestelling, {order.customer.firstName}!</h1>
        <p className="mx-auto mt-4 max-w-lg text-navy/70">
          {testMode
            ? "Testmodus: deze bestelling is aangemaakt zonder betaling en wordt niet verzonden."
            : status === "paid"
              ? `Je betaling is ontvangen. Je ontvangt een bevestiging op ${order.customer.email}. Verwachte levertijd: ${shipping.deliveryEstimate}.`
              : "We verwerken je betaling. Je ontvangt een bevestiging per e-mail zodra ze bevestigd is."}
        </p>
      </div>
      <div className="mx-auto mt-12 max-w-lg rounded-[2rem] bg-white/50 p-6 ring-1 ring-navy/[0.06] md:p-8">
        <ul className="space-y-3 border-b border-navy/10 pb-5">
          {order.lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-4">
              <span>{l.quantity} × {l.name}{l.variant && <span className="block text-sm text-navy/60">{l.variant}</span>}</span>
              <span className="tabular-nums">{formatPrice(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-5 space-y-2">
          <div className="flex justify-between"><dt className="text-navy/70">Verzending</dt><dd>{order.shipping === 0 ? "Gratis" : formatPrice(order.shipping)}</dd></div>
          <div className="flex justify-between text-lg font-semibold"><dt>Totaal</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
      </div>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        {!testMode && (
          <Link href={orderStatusPath(order.id)} className="btn btn-primary">
            Volg je bestelling
          </Link>
        )}
        <Link href="/shop" className="btn btn-outline">Verder winkelen</Link>
      </div>
    </div>
  );
}

export default function ConfirmationPage(props: PageProps<"/checkout/bevestiging">) {
  return (
    <div className="container-page pb-24 pt-14 md:pt-20">
      <Suspense fallback={<div className="mx-auto h-64 max-w-lg animate-pulse rounded-[2rem] bg-navy/5" />}>
        <Confirmation searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
