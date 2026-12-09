import type { CheckoutRequest, CustomerDetails } from "./types";

export type FieldErrors = Partial<Record<keyof CustomerDetails | "acceptedTerms" | "items", string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTCODE = { BE: /^\d{4}$/, NL: /^\d{4}\s?[A-Za-z]{2}$/ } as const;

const str = (v: unknown, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Valideert en normaliseert checkoutgegevens. Gedeeld door client en server. */
export function validateCheckout(input: unknown): { data?: CheckoutRequest; errors: FieldErrors } {
  const body = (input ?? {}) as Record<string, unknown>;
  const c = (body.customer ?? {}) as Record<string, unknown>;
  const country = c.country === "NL" ? "NL" : c.country === "BE" ? "BE" : undefined;

  const customer: CustomerDetails = {
    email: str(c.email, 200).toLowerCase(),
    firstName: str(c.firstName),
    lastName: str(c.lastName),
    phone: str(c.phone, 30) || undefined,
    street: str(c.street, 200),
    postalCode: str(c.postalCode, 10).toUpperCase(),
    city: str(c.city),
    country: country ?? "BE",
  };

  const errors: FieldErrors = {};
  if (!EMAIL.test(customer.email)) errors.email = "Vul een geldig e-mailadres in.";
  if (!customer.firstName) errors.firstName = "Vul je voornaam in.";
  if (!customer.lastName) errors.lastName = "Vul je achternaam in.";
  if (!customer.street) errors.street = "Vul je straat en huisnummer in.";
  if (!customer.city) errors.city = "Vul je gemeente of plaats in.";
  if (!country) errors.country = "We leveren in België en Nederland.";
  else if (!POSTCODE[country].test(customer.postalCode))
    errors.postalCode = country === "BE" ? "Een Belgische postcode heeft 4 cijfers." : "Bijv. 1234 AB";
  if (body.acceptedTerms !== true) errors.acceptedTerms = "Ga akkoord met de algemene voorwaarden.";

  const items = Array.isArray(body.items)
    ? body.items
        .filter((i) => i && typeof i.productId === "string" && typeof i.variantId === "string")
        .map((i) => ({ productId: i.productId, variantId: i.variantId, quantity: Number(i.quantity) || 1 }))
    : [];
  if (items.length === 0) errors.items = "Je winkelmand is leeg.";

  if (Object.keys(errors).length) return { errors };
  return { data: { customer, items, acceptedTerms: true }, errors };
}
