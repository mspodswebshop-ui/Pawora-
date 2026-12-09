import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { shipping, site } from "@/config/site";
import { formatPrice } from "@/lib/format";
import { getProductByIdSync } from "@/lib/catalog";
import { syncIfStale } from "@/lib/fulfillment";
import { getOrder } from "@/lib/orders";
import { orderStatusPath, verifyOrderToken } from "@/lib/orders/link";
import type { Order } from "@/lib/orders/types";
import { OrderTimeline } from "@/components/order/OrderTimeline";

export const metadata: Metadata = {
  title: "Volg je bestelling",
  description: "Bekijk de status van je PAWORA-bestelling en volg je pakket.",
  robots: { index: false, follow: true },
  alternates: { canonical: "/bestelling" },
};

/** Zoekt een bestelling op met bestelnummer + e-mailadres en stuurt door naar de statuspagina. */
async function lookup(formData: FormData) {
  "use server";
  const nr = String(formData.get("nr") ?? "").trim().toUpperCase();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const order = nr ? await getOrder(nr) : undefined;
  if (!order || order.customer.email.toLowerCase() !== email || order.status === "pending_payment") {
    redirect("/bestelling?fout=1");
  }
  redirect(orderStatusPath(order.id));
}

function imageFor(order: Order, i: number) {
  const l = order.lines[i];
  const p = getProductByIdSync(l.productId);
  const v = p?.variants.find((x) => x.id === l.variantId);
  return p?.images[v?.imageIndex ?? 0] ?? p?.images[0];
}

const headline: Record<Order["status"], { title: string; text: string }> = {
  pending_payment: { title: "Betaling nog niet ontvangen", text: "We hebben nog geen geslaagde betaling voor deze bestelling." },
  paid: { title: "Bestelling bevestigd", text: "We hebben je betaling ontvangen en geven je bestelling door aan ons magazijn." },
  sent_to_supplier: { title: "We maken je bestelling klaar", text: "Je bestelling wordt klaargemaakt voor verzending. Je krijgt een e-mail met track & trace zodra het pakket vertrekt." },
  shipped: { title: "Je pakket is onderweg", text: "Volg je pakket met de track & trace-code hieronder." },
  delivered: { title: "Je pakket is bezorgd", text: "We hopen dat je hond er veel plezier aan heeft!" },
  cancelled: { title: "Bestelling geannuleerd", text: "Deze bestelling is geannuleerd. Neem contact op als je vragen hebt." },
};

async function Status({ searchParams }: { searchParams: PageProps<"/bestelling">["searchParams"] }) {
  const { nr, t, fout } = await searchParams;
  const orderId = typeof nr === "string" ? nr : "";
  const token = typeof t === "string" ? t : "";

  let order = orderId && token && verifyOrderToken(orderId, token) ? await getOrder(orderId) : undefined;

  if (!order) {
    return (
      <div className="mx-auto max-w-md">
        <p className="eyebrow text-center">Klantenservice</p>
        <h1 className="mt-3 text-center font-display text-4xl md:text-5xl">Volg je bestelling</h1>
        <p className="mt-4 text-center text-navy/70">
          Vul je bestelnummer en e-mailadres in. Je vindt het bestelnummer in je bevestigingsmail (bv. PW-1A2B3C4D).
        </p>
        <form action={lookup} className="mt-10 space-y-4 rounded-[2rem] bg-white/60 p-6 ring-1 ring-navy/[0.06] md:p-8">
          {fout && (
            <p role="alert" className="rounded-xl bg-navy/5 px-4 py-3 text-sm">
              We vonden geen bestelling met deze gegevens. Controleer je bestelnummer en e-mailadres.
            </p>
          )}
          <label className="block">
            <span className="text-sm font-medium">Bestelnummer</span>
            <input name="nr" required placeholder="PW-1A2B3C4D" autoComplete="off" className="mt-2 w-full rounded-xl border border-navy/15 bg-white px-4 py-3 uppercase outline-none focus:border-navy" />
          </label>
          <label className="block">
            <span className="text-sm font-medium">E-mailadres</span>
            <input name="email" type="email" required autoComplete="email" className="mt-2 w-full rounded-xl border border-navy/15 bg-white px-4 py-3 outline-none focus:border-navy" />
          </label>
          <button type="submit" className="btn btn-primary w-full">Bekijk status</button>
        </form>
      </div>
    );
  }

  // Haal de laatste status op bij de leverancier als dat een tijd geleden is (vangnet voor gemiste webhooks).
  order = await syncIfStale(order);

  const h = headline[order.status];
  const c = order.customer;
  return (
    <div className="mx-auto max-w-2xl">
      <p className="eyebrow text-center">Bestelling {order.id}</p>
      <h1 className="mt-3 text-center font-display text-4xl md:text-5xl">{h.title}</h1>
      <p className="mx-auto mt-4 max-w-lg text-center text-navy/70">{h.text}</p>

      {order.status !== "cancelled" && (
        <div className="mt-10 rounded-[2rem] bg-white/60 p-6 ring-1 ring-navy/[0.06] md:p-8">
          <OrderTimeline order={order} />
        </div>
      )}

      {order.shipment && (
        <div className="mt-6 flex flex-col gap-4 rounded-[2rem] bg-navy p-6 text-cream sm:flex-row sm:items-center sm:justify-between md:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/60">Track &amp; trace · {order.shipment.carrier}</p>
            <p className="mt-2 break-all font-display text-xl">{order.shipment.trackingCode}</p>
          </div>
          {order.shipment.trackingUrl && (
            <a href={order.shipment.trackingUrl} target="_blank" rel="noopener noreferrer" className="btn btn-light shrink-0">
              Volg je pakket
            </a>
          )}
        </div>
      )}

      <div className="mt-6 rounded-[2rem] bg-white/60 p-6 ring-1 ring-navy/[0.06] md:p-8">
        <ul className="divide-y divide-navy/10">
          {order.lines.map((l, i) => {
            const img = imageFor(order, i);
            return (
              <li key={l.variantId} className="flex items-center gap-4 py-4 first:pt-0">
                {img && (
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-navy/5">
                    <Image src={img.src} alt="" fill sizes="64px" className="object-cover" />
                  </span>
                )}
                <span className="flex-1">
                  <span className="block font-display text-lg leading-snug">{l.name}</span>
                  <span className="text-sm text-navy/60">{l.variant ? `${l.variant} · ` : ""}Aantal: {l.quantity}</span>
                </span>
                <span className="tabular-nums">{formatPrice(l.unitPrice * l.quantity)}</span>
              </li>
            );
          })}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-navy/10 pt-4">
          <div className="flex justify-between text-navy/70"><dt>Verzending</dt><dd>{order.shipping === 0 ? "Gratis" : formatPrice(order.shipping)}</dd></div>
          <div className="flex justify-between text-lg font-semibold"><dt>Totaal</dt><dd>{formatPrice(order.total)}</dd></div>
        </dl>
        <div className="mt-6 grid gap-6 border-t border-navy/10 pt-6 text-sm sm:grid-cols-2">
          <div>
            <p className="eyebrow !text-[0.68rem]">Leveradres</p>
            <p className="mt-2 leading-relaxed">{c.firstName} {c.lastName}<br />{c.street}<br />{c.postalCode} {c.city}<br />{c.country === "BE" ? "België" : "Nederland"}</p>
          </div>
          <div>
            <p className="eyebrow !text-[0.68rem]">Goed om te weten</p>
            <p className="mt-2 leading-relaxed text-navy/75">
              Verwachte levertijd: {shipping.deliveryEstimate}. Meerdere producten kunnen in aparte pakketten aankomen.
            </p>
          </div>
        </div>
      </div>

      <p className="mt-8 text-center text-sm text-navy/70">
        Vragen? <Link href="/contact" className="underline underline-offset-4">Neem contact op</Link> of mail naar {site.contact.email}.
      </p>
    </div>
  );
}

export default function OrderStatusPage(props: PageProps<"/bestelling">) {
  return (
    <div className="container-page pb-24 pt-14 md:pt-20">
      <Suspense fallback={<div className="mx-auto h-96 max-w-2xl animate-pulse rounded-[2rem] bg-navy/5" />}>
        <Status searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
