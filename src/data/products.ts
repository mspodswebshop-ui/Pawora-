import type { Category, Product } from "@/lib/catalog/types";

/**
 * TIJDELIJKE PRODUCTDATA
 * ---------------------
 * Deze producten zijn placeholders tot de echte leveranciersproducten
 * gekoppeld zijn (zie src/lib/suppliers). Beschrijvingen bevatten bewust
 * geen claims over materialen of afmetingen die nog niet bevestigd zijn.
 * Geen beoordelingen, kortingen of voorraadaantallen: die worden pas getoond
 * wanneer echte data van de leverancier beschikbaar is.
 */

export const categories: Category[] = [
  { slug: "onderweg", name: "Onderweg" },
  { slug: "eten-drinken", name: "Eten & drinken" },
  { slug: "comfort", name: "Comfort" },
  { slug: "verzorging", name: "Verzorging" },
];

const placeholder = { supplier: "placeholder" };

export const products: Product[] = [
  {
    id: "p-car-seat-cover",
    slug: "premium-dog-car-seat-cover",
    name: "Premium Dog Car Seat Cover",
    category: "onderweg",
    price: 4999,
    shortDescription: "Beschermt je achterbank tegen haren, modder en krassen.",
    description: [
      "Een beschermhoes voor de achterbank die je auto proper houdt na elke wandeling. De hoes wordt aan de hoofdsteunen bevestigd en vormt zo een comfortabele plek voor je hond.",
      "Na de rit neem je de hoes eenvoudig uit om ze uit te kloppen of schoon te maken.",
    ],
    features: [
      "Bevestiging aan de hoofdsteunen",
      "Beschermt zitting en rugleuning",
      "Eenvoudig te verwijderen en te reinigen",
    ],
    images: [
      { src: "/products/car-seat-cover.svg", alt: "Illustratie van de Premium Dog Car Seat Cover" },
      { src: "/products/car-seat-cover-alt.svg", alt: "Illustratie van de Premium Dog Car Seat Cover, detail" },
    ],
    options: [{ name: "Maat", values: ["Standaard", "XL (SUV)"] }],
    variants: [
      { id: "v-csc-std", options: { Maat: "Standaard" }, available: true },
      { id: "v-csc-xl", options: { Maat: "XL (SUV)" }, available: true },
    ],
    bestseller: true,
    source: placeholder,
  },
  {
    id: "p-slow-feeder",
    slug: "slow-feeder-bundle",
    name: "Slow Feeder Bundle",
    category: "eten-drinken",
    price: 3499,
    shortDescription: "Laat je hond rustiger eten met een slimme voerbak.",
    description: [
      "Een slow feeder heeft een reliëf in de bak, waardoor je hond trager en bewuster eet. Ideaal voor honden die hun maaltijd in een paar seconden naar binnen schrokken.",
      "De bundel combineert een slow feeder met bijpassende accessoires voor dagelijks gebruik.",
    ],
    features: [
      "Reliëfpatroon dat het eettempo vertraagt",
      "Geschikt voor droog- en natvoer",
      "Eenvoudig schoon te maken",
    ],
    images: [
      { src: "/products/slow-feeder.svg", alt: "Illustratie van de Slow Feeder Bundle" },
      { src: "/products/slow-feeder-alt.svg", alt: "Illustratie van de Slow Feeder Bundle, bovenaanzicht" },
    ],
    options: [{ name: "Kleur", values: ["Navy", "Crème"] }],
    variants: [
      { id: "v-sf-navy", options: { Kleur: "Navy" }, available: true },
      { id: "v-sf-cream", options: { Kleur: "Crème" }, available: true },
    ],
    bestseller: true,
    source: placeholder,
  },
  {
    id: "p-travel-set",
    slug: "dog-travel-set",
    name: "Dog Travel Set",
    category: "onderweg",
    price: 3999,
    shortDescription: "Alles voor onderweg: drinken, voer en opbergen in één set.",
    description: [
      "Een compacte set voor dagtrips, wandelingen en vakanties. Zo heb je altijd water en een bakje bij de hand, waar je ook bent.",
      "Alles past samen in een handige opbergtas.",
    ],
    features: [
      "Compact mee te nemen",
      "Voor wandelingen, dagtrips en vakanties",
      "Opbergtas inbegrepen",
    ],
    images: [
      { src: "/products/travel-set.svg", alt: "Illustratie van de Dog Travel Set" },
      { src: "/products/travel-set-alt.svg", alt: "Illustratie van de Dog Travel Set, onderdelen" },
    ],
    options: [],
    variants: [{ id: "v-ts-default", options: {}, available: true }],
    bestseller: true,
    source: placeholder,
  },
  {
    id: "p-waterproof-blanket",
    slug: "waterproof-dog-blanket",
    name: "Waterproof Dog Blanket",
    category: "comfort",
    price: 3999,
    shortDescription: "Een zachte, waterafstotende deken voor bank, bed of koffer.",
    description: [
      "Een zachte deken met een waterafstotende laag, zodat natte poten en kleine ongelukjes niet doordringen tot je meubels.",
      "Leg hem op de bank, het bed of in de koffer van de auto.",
    ],
    features: [
      "Waterafstotende onderlaag",
      "Zachte bovenzijde",
      "Voor binnen en onderweg",
    ],
    images: [
      { src: "/products/blanket.svg", alt: "Illustratie van de Waterproof Dog Blanket" },
      { src: "/products/blanket-alt.svg", alt: "Illustratie van de Waterproof Dog Blanket, opgevouwen" },
    ],
    options: [{ name: "Maat", values: ["M", "L", "XL"] }],
    variants: [
      { id: "v-wb-m", options: { Maat: "M" }, available: true },
      { id: "v-wb-l", options: { Maat: "L" }, available: true },
      { id: "v-wb-xl", options: { Maat: "XL" }, available: true },
    ],
    bestseller: true,
    source: placeholder,
  },
  {
    id: "p-grooming-bundle",
    slug: "grooming-bundle",
    name: "Grooming Bundle",
    category: "verzorging",
    price: 4499,
    shortDescription: "De basis voor een verzorgde vacht, thuis.",
    description: [
      "Een verzorgingsset met de essentials om de vacht van je hond thuis bij te houden: borstelen, ontklitten en afwerken.",
      "Regelmatig borstelen helpt losse haren te verwijderen voor ze op je vloer belanden.",
    ],
    features: [
      "Essentials voor vachtverzorging",
      "Voor regelmatig gebruik thuis",
      "Samen opgeborgen in één set",
    ],
    images: [
      { src: "/products/grooming.svg", alt: "Illustratie van de Grooming Bundle" },
      { src: "/products/grooming-alt.svg", alt: "Illustratie van de Grooming Bundle, onderdelen" },
    ],
    options: [],
    variants: [{ id: "v-gb-default", options: {}, available: true }],
    bestseller: true,
    source: placeholder,
  },
];
