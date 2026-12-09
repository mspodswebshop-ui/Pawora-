import type { Metadata } from "next";
import { Suspense } from "react";
import { products } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { getSql } from "@/lib/db";
import { listOrders } from "@/lib/orders";
import type { Order } from "@/lib/orders/types";
import { isTestMode } from "@/lib/payments";
import { getSupplier } from "@/lib/suppliers";
import { getCjBalance, lookupCjVariant } from "@/lib/suppliers/cj";
import {
  loginAction,
  logoutAction,
  markDeliveredAction,
  markPaidTestAction,
  markShippedAction,
  registerWebhookAction,
  retryForwardAction,
  syncAllAction,
  syncOrderAction,
} from "./actions";

export const metadata: Metadata = { title: "Beheer", robots: { index: false, follow: false } };

const STATUS: Record<Order["status"], string> = {
  pending_payment: "Wacht op betaling",
  paid: "Betaald",
  sent_to_supplier: "Bij leverancier",
  shipped: "Verzonden",
  delivered: "Bezorgd",
  cancelled: "Geannuleerd",
};

function Pill({ ok, children }: { ok: boolean | null; children: React.ReactNode }) {
  const cls = ok === null ? "bg-navy/5 text-navy/60" : ok ? "bg-navy text-cream" : "bg-white text-navy ring-1 ring-navy/30";
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>{ok === false ? "✕" : ok ? "✓" : "•"} {children}</span>;
}

async function Connections() {
  const supplier = getSupplier();
  const db = !!getSql();
  const mail = !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
  let balance: string | null = null;
  let cjError: string | null = null;
  const skuRows: { label: string; sku?: string; found?: string; error?: string }[] = [];

  if (supplier.id === "cj") {
    try {
      balance = `$ ${(await getCjBalance()).toFixed(2)}`;
    } catch (err) {
      cjError = err instanceof Error ? err.message : String(err);
    }
    for (const p of products) {
      for (const v of p.variants) {
        const label = `${p.name}${Object.values(v.options).length ? ` – ${Object.values(v.options).join(", ")}` : ""}`;
        if (!v.supplierSku && !v.cjVid) {
          skuRows.push({ label });
          continue;
        }
        if (v.cjVid) {
          skuRows.push({ label, sku: v.cjVid, found: "vid ingesteld" });
          continue;
        }
        try {
          const found = cjError ? null : await lookupCjVariant(v.supplierSku!);
          skuRows.push({ label, sku: v.supplierSku, found: found ? found.variantNameEn ?? found.variantKey ?? found.vid : undefined, error: found ? undefined : "niet gevonden" });
        } catch (err) {
          skuRows.push({ label, sku: v.supplierSku, error: err instanceof Error ? err.message : String(err) });
        }
      }
    }
  }

  return (
    <section className="rounded-[2rem] bg-white/60 p-6 ring-1 ring-navy/[0.06] md:p-8">
      <h2 className="font-display text-2xl">Koppelingen</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        <Pill ok={db}>{db ? "Database" : "Geen database (bestellingen tijdelijk)"}</Pill>
        <Pill ok={mail}>{mail ? "E-mail actief" : "E-mail nog niet ingesteld"}</Pill>
        <Pill ok={!isTestMode()}>{isTestMode() ? "Betalingen: testmodus" : "Betalingen: live"}</Pill>
        <Pill ok={supplier.id === "cj" ? !cjError : false}>
          {supplier.id === "cj" ? (cjError ? `CJ: ${cjError}` : `CJ verbonden · saldo ${balance}`) : "Leverancier: handmatig (geen CJ_API_KEY)"}
        </Pill>
        {supplier.id === "cj" && <Pill ok={process.env.CJ_AUTO_PAY === "true"}>{process.env.CJ_AUTO_PAY === "true" ? "Automatisch betalen met CJ-saldo" : "CJ-bestellingen zelf betalen in CJ"}</Pill>}
      </div>
      {supplier.id === "cj" && (
        <>
          <form action={registerWebhookAction} className="mt-5">
            <button className="btn btn-outline !py-2 text-sm">CJ-webhook registreren</button>
          </form>
          <h3 className="mt-8 font-display text-lg">Producten gekoppeld aan CJ</h3>
          <ul className="mt-3 divide-y divide-navy/10 text-sm">
            {skuRows.map((r) => (
              <li key={r.label} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span>{r.label}</span>
                <span className={r.found ? "text-navy" : "font-semibold"}>
                  {r.sku ? <code className="mr-2 text-xs text-navy/60">{r.sku}</code> : null}
                  {r.found ? `✓ ${r.found}` : r.error ? `✕ ${r.error}` : "✕ nog geen CJ-SKU"}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function OrderRow({ o, test }: { o: Order; test: boolean }) {
  const c = o.customer;
  return (
    <li className="rounded-[1.5rem] bg-white/60 p-5 ring-1 ring-navy/[0.06]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-display text-lg">{o.id} · {formatPrice(o.total)}</p>
          <p className="text-sm text-navy/65">
            {new Date(o.createdAt).toLocaleString("nl-BE", { dateStyle: "medium", timeStyle: "short" })} · {c.firstName} {c.lastName}, {c.city} ({c.country}) · {c.email}
          </p>
        </div>
        <span className="rounded-full bg-navy px-3 py-1 text-xs font-semibold text-cream">{STATUS[o.status]}</span>
      </div>
      <ul className="mt-3 text-sm">
        {o.lines.map((l) => <li key={l.variantId}>{l.quantity} × {l.name}{l.variant ? ` (${l.variant})` : ""}</li>)}
      </ul>
      {(o.supplier || o.shipment) && (
        <p className="mt-2 text-xs text-navy/60">
          {o.supplier?.orderId && <>Leverancier: {o.supplier.name} #{o.supplier.orderId} · {o.supplier.status ?? "–"} </>}
          {o.shipment && <>· Track: {o.shipment.carrier} {o.shipment.trackingCode}</>}
        </p>
      )}
      {o.supplier?.error && <p className="mt-2 rounded-xl bg-navy/5 px-3 py-2 text-sm font-medium">⚠️ {o.supplier.error}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {o.status === "pending_payment" && test && (
          <form action={markPaidTestAction}><input type="hidden" name="id" value={o.id} /><button className="btn btn-outline !py-2 text-sm">Markeer als betaald (test)</button></form>
        )}
        {o.status === "paid" && (
          <form action={retryForwardAction}><input type="hidden" name="id" value={o.id} /><button className="btn btn-primary !py-2 text-sm">Naar leverancier sturen</button></form>
        )}
        {(o.status === "sent_to_supplier" || o.status === "shipped") && o.supplier?.name === "cj" && (
          <form action={syncOrderAction}><input type="hidden" name="id" value={o.id} /><button className="btn btn-outline !py-2 text-sm">Status ophalen bij CJ</button></form>
        )}
        {(o.status === "paid" || o.status === "sent_to_supplier") && (
          <form action={markShippedAction} className="flex flex-wrap gap-2">
            <input type="hidden" name="id" value={o.id} />
            <input name="carrier" placeholder="Vervoerder" className="w-28 rounded-full border border-navy/15 bg-white px-3 text-sm" />
            <input name="code" placeholder="Trackingcode" className="w-40 rounded-full border border-navy/15 bg-white px-3 text-sm" />
            <button className="btn btn-outline !py-2 text-sm">Verzonden</button>
          </form>
        )}
        {o.status === "shipped" && (
          <form action={markDeliveredAction}><input type="hidden" name="id" value={o.id} /><button className="btn btn-outline !py-2 text-sm">Bezorgd</button></form>
        )}
      </div>
    </li>
  );
}

async function Admin({ searchParams }: { searchParams: PageProps<"/beheer">["searchParams"] }) {
  const { msg, fout } = await searchParams;
  if (!adminConfigured()) {
    return <p className="text-center">Stel eerst <code>ADMIN_PASSWORD</code> in bij de omgevingsvariabelen van de server.</p>;
  }
  if (!(await isAdmin())) {
    return (
      <form action={loginAction} className="mx-auto max-w-sm space-y-4 rounded-[2rem] bg-white/60 p-8 ring-1 ring-navy/[0.06]">
        <h1 className="font-display text-3xl">Beheer</h1>
        {fout && <p role="alert" className="text-sm font-medium">Verkeerd wachtwoord.</p>}
        <input name="password" type="password" required autoComplete="current-password" placeholder="Wachtwoord" className="w-full rounded-xl border border-navy/15 bg-white px-4 py-3" />
        <button className="btn btn-primary w-full">Inloggen</button>
      </form>
    );
  }

  const orders = await listOrders(100);
  const test = isTestMode();
  const attention = orders.filter((o) => o.supplier?.error || o.status === "paid");
  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">PAWORA</p>
          <h1 className="mt-2 font-display text-4xl">Bestellingen</h1>
        </div>
        <div className="flex gap-2">
          <form action={syncAllAction}><button className="btn btn-outline !py-2 text-sm">Alles synchroniseren</button></form>
          <form action={logoutAction}><button className="btn btn-outline !py-2 text-sm">Uitloggen</button></form>
        </div>
      </div>
      {typeof msg === "string" && <p role="status" className="rounded-2xl bg-navy px-5 py-3 text-sm text-cream">{msg}</p>}
      {attention.length > 0 && (
        <p className="rounded-2xl bg-white px-5 py-3 text-sm font-medium ring-1 ring-navy/20">
          ⚠️ {attention.length} bestelling(en) hebben aandacht nodig.
        </p>
      )}
      <Suspense fallback={<div className="h-40 animate-pulse rounded-[2rem] bg-navy/5" />}>
        <Connections />
      </Suspense>
      {orders.length === 0 ? (
        <p className="text-navy/70">Nog geen bestellingen.</p>
      ) : (
        <ul className="space-y-4">{orders.map((o) => <OrderRow key={o.id} o={o} test={test} />)}</ul>
      )}
    </div>
  );
}

export default function AdminPage(props: PageProps<"/beheer">) {
  return (
    <div className="container-page pb-24 pt-10 md:pt-14">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-[2rem] bg-navy/5" />}>
        <Admin searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
