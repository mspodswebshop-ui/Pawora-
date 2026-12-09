"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import { site } from "@/config/site";
import { priceCart } from "@/lib/cart/pricing";
import { useCartHydrated, useCartItems } from "@/lib/cart/store";
import { formatPrice } from "@/lib/format";
import type { FieldErrors } from "@/lib/orders/validate";
import { validateCheckout } from "@/lib/orders/validate";
import { CartSummary } from "@/components/cart/CartSummary";

function Field({
  name, label, error, type = "text", autoComplete, required = true, className = "", children,
}: {
  name: string; label: string; error?: string; type?: string; autoComplete?: string; required?: boolean; className?: string; children?: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label} {!required && <span className="font-normal text-navy/50">(optioneel)</span>}
      </label>
      {children ?? (
        <input
          id={name} name={name} type={type} autoComplete={autoComplete} required={required}
          aria-invalid={!!error} aria-describedby={error ? `${name}-error` : undefined}
          className="field"
        />
      )}
      {error && <p id={`${name}-error`} className="mt-1.5 text-sm font-semibold">{error}</p>}
    </div>
  );
}

export function CheckoutForm({ testMode }: { testMode: boolean }) {
  const items = useCartItems();
  const hydrated = useCartHydrated();
  const totals = useMemo(() => priceCart(items), [items]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFormError(null);
    const fd = new FormData(e.currentTarget);
    const payload = {
      customer: Object.fromEntries(
        ["email", "firstName", "lastName", "phone", "street", "postalCode", "city", "country"].map((k) => [k, fd.get(k)]),
      ),
      items,
      acceptedTerms: fd.get("acceptedTerms") === "on",
    };
    const local = validateCheckout(payload);
    setErrors(local.errors);
    if (!local.data) {
      const first = Object.keys(local.errors)[0];
      document.getElementById(first)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        if (json.errors) setErrors(json.errors);
        setFormError(json.error ?? "Controleer de gemarkeerde velden.");
        setSubmitting(false);
        return;
      }
      window.location.assign(json.checkoutUrl);
    } catch {
      setFormError("Er ging iets mis met de verbinding. Probeer het opnieuw.");
      setSubmitting(false);
    }
  }

  if (!hydrated) return <div className="h-96 animate-pulse rounded-[2rem] bg-navy/5" />;

  if (totals.lines.length === 0) {
    return (
      <div className="rounded-[2rem] bg-navy/5 px-6 py-20 text-center">
        <p className="font-display text-3xl">Je winkelmandje is leeg</p>
        <Link href="/shop" className="btn btn-primary mt-8">Bekijk de collectie</Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      <div className="space-y-10 lg:col-span-7">
        {testMode && (
          <p role="note" className="rounded-2xl border border-navy/20 px-5 py-4 text-sm leading-relaxed">
            <strong>Testmodus:</strong> er is nog geen betaalprovider gekoppeld. Je bestelling wordt aangemaakt,
            maar er wordt niet betaald en er wordt niets verzonden.
          </p>
        )}

        <fieldset>
          <legend className="font-display text-2xl">Contactgegevens</legend>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field name="email" label="E-mailadres" type="email" autoComplete="email" error={errors.email} className="sm:col-span-2" />
            <Field name="phone" label="Telefoonnummer" type="tel" autoComplete="tel" required={false} className="sm:col-span-2" />
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-2xl">Leveringsadres</legend>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field name="firstName" label="Voornaam" autoComplete="given-name" error={errors.firstName} />
            <Field name="lastName" label="Achternaam" autoComplete="family-name" error={errors.lastName} />
            <Field name="street" label="Straat en huisnummer" autoComplete="street-address" error={errors.street} className="sm:col-span-2" />
            <Field name="postalCode" label="Postcode" autoComplete="postal-code" error={errors.postalCode} />
            <Field name="city" label="Gemeente / plaats" autoComplete="address-level2" error={errors.city} />
            <Field name="country" label="Land" error={errors.country} className="sm:col-span-2">
              <select id="country" name="country" autoComplete="country" defaultValue="BE" className="field">
                {site.countries.map((c) => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </Field>
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display text-2xl">Betaling</legend>
          <p className="mt-3 leading-relaxed text-navy/70">
            {testMode
              ? "In testmodus wordt de betaalstap overgeslagen."
              : "Na het plaatsen van je bestelling word je doorgestuurd naar onze beveiligde betaalpagina."}
          </p>
        </fieldset>
      </div>

      <aside className="lg:col-span-5">
        <div className="rounded-[2rem] bg-white/50 p-6 ring-1 ring-navy/[0.06] md:p-8 lg:sticky lg:top-28">
          <h2 className="font-display text-2xl">Je bestelling</h2>
          <ul className="mt-5 space-y-3 border-b border-navy/10 pb-5 text-[0.95rem]">
            {totals.lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-4">
                <span>
                  {l.item.quantity} × {l.product.name}
                  {l.variantLabel && <span className="block text-sm text-navy/60">{l.variantLabel}</span>}
                </span>
                <span className="tabular-nums">{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5"><CartSummary totals={totals} /></div>

          <label className="mt-6 flex gap-3 text-sm leading-relaxed">
            <input id="acceptedTerms" name="acceptedTerms" type="checkbox" className="mt-1 h-4 w-4 accent-navy" aria-invalid={!!errors.acceptedTerms} />
            <span>
              Ik ga akkoord met de <Link href="/algemene-voorwaarden" target="_blank" className="underline underline-offset-4">algemene voorwaarden</Link> en
              heb het <Link href="/privacybeleid" target="_blank" className="underline underline-offset-4">privacybeleid</Link> gelezen.
            </span>
          </label>
          {errors.acceptedTerms && <p className="mt-1.5 text-sm font-semibold">{errors.acceptedTerms}</p>}
          {errors.items && <p className="mt-3 text-sm font-semibold">{errors.items}</p>}
          {formError && <p role="alert" className="mt-4 rounded-xl bg-navy/5 px-4 py-3 text-sm font-semibold">{formError}</p>}

          <button type="submit" disabled={submitting} className="btn btn-primary mt-6 w-full">
            {submitting ? "Bezig…" : `Bestellen en betalen · ${formatPrice(totals.total)}`}
          </button>
        </div>
      </aside>
    </form>
  );
}
