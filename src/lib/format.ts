const eur = new Intl.NumberFormat("nl-BE", { style: "currency", currency: "EUR" });

/** Formatteert een bedrag in centen als euro, bv. 4999 → "€ 49,99". */
export function formatPrice(cents: number): string {
  return eur.format(cents / 100);
}
