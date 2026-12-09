/**
 * Centrale winkelinstellingen.
 * ⚠️ Waarden gemarkeerd met TODO zijn tijdelijk en moeten vóór livegang
 * worden aangevuld met je echte bedrijfs- en verzendgegevens.
 */
export const site = {
  name: "PAWORA",
  tagline: "Premium accessoires voor honden",
  description:
    "PAWORA selecteert premium accessoires voor honden: voor onderweg, aan tafel, in huis en voor de vachtverzorging. Levering in België en Nederland.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "nl_BE",
  currency: "EUR",
  countries: [
    { code: "BE", name: "België" },
    { code: "NL", name: "Nederland" },
  ],
  contact: {
    email: "hallo@pawora.example", // TODO: echt e-mailadres
    responseTime: "Wij beantwoorden berichten binnen 1 à 2 werkdagen.",
  },
  company: {
    legalName: "[Bedrijfsnaam]", // TODO
    address: "[Straat en nummer, postcode, gemeente]", // TODO
    vatNumber: "[BTW-/KBO-nummer]", // TODO
  },
} as const;

export const shipping = {
  /** Verzendkosten in centen. TODO: afstemmen op je leverancier. */
  standardCost: 599,
  /** Gratis verzending vanaf dit subtotaal (in centen). Zet op null om uit te schakelen. */
  freeFrom: 5000 as number | null,
  /** Verwachte levertijd bij dropshipping. TODO: afstemmen op je leverancier. */
  deliveryEstimate: "5 tot 10 werkdagen",
  returnDays: 14,
} as const;

export const nav = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/over-ons", label: "Over ons" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerLinks = [
  { href: "/contact", label: "Contact" },
  { href: "/bestelling", label: "Volg je bestelling" },
  { href: "/veelgestelde-vragen", label: "Veelgestelde vragen" },
  { href: "/verzendbeleid", label: "Verzendbeleid" },
  { href: "/retourbeleid", label: "Retourbeleid" },
  { href: "/privacybeleid", label: "Privacybeleid" },
  { href: "/algemene-voorwaarden", label: "Algemene voorwaarden" },
] as const;

export const media = {
  /**
   * Sfeerbeelden (tijdelijk, via Unsplash). Vervang door eigen beeldmateriaal.
   * Als een beeld niet laadt, valt de site terug op een merkillustratie.
   */
  hero: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=2000&q=80",
  about: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1600&q=80",
} as const;
