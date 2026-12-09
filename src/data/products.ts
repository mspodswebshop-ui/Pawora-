import type { Category, Product } from "@/lib/catalog/types";

/**
 * PRODUCTDATA
 * -----------
 * Prijzen, namen en foto's zijn aangeleverd door PAWORA.
 * Beschrijvingen bevatten bewust geen claims over maten, materialen of
 * gezondheid die nog niet door de leverancier bevestigd zijn.
 * Geen beoordelingen, kortingen of voorraadaantallen.
 * Car Seat Cover en Comfort Blanket gebruiken nog een illustratie
 * tot de leveranciersfoto's beschikbaar zijn.
 */

export const categories: Category[] = [
  { slug: "onderweg", name: "Onderweg" },
  { slug: "eten-drinken", name: "Eten & drinken" },
  { slug: "comfort", name: "Comfort" },
  { slug: "verzorging", name: "Verzorging" },
];

const pending = { supplier: "pending" };

export const products: Product[] = [
  {
    id: "p-car-lounge",
    slug: "car-lounge-autobed-voor-honden",
    name: "PAWORA Car Lounge",
    category: "onderweg",
    price: 9999,
    searchTerm: "Dog Car Seat Bed",
    shortDescription: "Een luxe, zachte lounge voor je hond op de achterbank.",
    description: [
      "Een knusse lounge voor op de achterbank. Het zachte, geribbelde pluche en de opstaande randen geven je hond een eigen plek om tijdens de rit te liggen.",
      "De lounge hangt met verstelbare riemen aan de hoofdsteunen en beschermt meteen je zetel tegen haren en vuil. Je kunt hem ook in de koffer gebruiken.",
    ],
    features: [
      "Zacht, geribbeld pluche met opstaande randen",
      "Verstelbare riemen rond de hoofdsteunen",
      "Voor op de achterbank of in de koffer",
      "Beschermt je zetel tegen haren en vuil",
    ],
    images: [
      { src: "/products/car-lounge-beige-koffer.jpg", alt: "Hond zit in de beige PAWORA Car Lounge in de koffer van een SUV" },
      { src: "/products/car-lounge-beige.jpg", alt: "Beige PAWORA Car Lounge met bruine bevestigingsriemen" },
      { src: "/products/car-lounge-camel.jpg", alt: "Hond ligt in de camelkleurige PAWORA Car Lounge op de achterbank" },
      { src: "/products/car-lounge-grijs.jpg", alt: "Hond ligt in de grijze PAWORA Car Lounge op de achterbank" },
    ],
    options: [{ name: "Kleur", values: ["Beige", "Camel", "Grijs"] }],
    variants: [
      { id: "v-cl-beige", options: { Kleur: "Beige" }, imageIndex: 0, available: true },
      { id: "v-cl-camel", options: { Kleur: "Camel" }, imageIndex: 2, available: true },
      { id: "v-cl-grijs", options: { Kleur: "Grijs" }, imageIndex: 3, available: true },
    ],
    bestseller: true,
    source: pending,
  },
  {
    id: "p-go-bottle",
    slug: "go-bottle-2-in-1-drinkfles",
    name: "PAWORA Go Bottle 2-in-1",
    category: "onderweg",
    price: 3499,
    searchTerm: "Portable Dog Water Bottle",
    shortDescription: "Water en voer in één fles, voor elke wandeling.",
    description: [
      "Water en voer in één draagbare fles. Klap het drinkbakje open en laat je hond onderweg drinken, zonder losse bakjes mee te sleuren.",
      "Onderaan zit een apart vak voor voer of snoepjes. Ideaal voor wandelingen, dagtrips en in de auto.",
    ],
    features: [
      "Waterreservoir met drinkbakje",
      "Apart vak voor voer of snoepjes",
      "Bediening met één hand",
      "Ophanglusje bovenaan",
    ],
    images: [
      { src: "/products/go-bottle-roze.jpg", alt: "Roze PAWORA Go Bottle met watervak en voervak" },
      { src: "/products/go-bottle-blauw.jpg", alt: "Blauwe PAWORA Go Bottle met watervak en voervak" },
      { src: "/products/go-bottle-sfeer.jpg", alt: "Corgi drinkt uit de roze Go Bottle in het gras" },
    ],
    options: [{ name: "Kleur", values: ["Roze", "Blauw"] }],
    variants: [
      { id: "v-gb-roze", options: { Kleur: "Roze" }, imageIndex: 0, available: true },
      { id: "v-gb-blauw", options: { Kleur: "Blauw" }, imageIndex: 1, available: true },
    ],
    bestseller: true,
    source: pending,
  },
  {
    id: "p-feeding-puzzle",
    slug: "smart-feeding-puzzle",
    name: "Smart Feeding Puzzle",
    category: "eten-drinken",
    price: 3999,
    searchTerm: "Interactive Dog Puzzle Feeder",
    shortDescription: "Maak van elke maaltijd een spelletje.",
    description: [
      "Verstop voer of snoepjes onder de schuifdekseltjes en in de draaischijf, en laat je hond zelf ontdekken hoe hij erbij komt.",
      "Zo eet hij rustiger en heeft hij meteen een uitdaging voor zijn hoofd. Leuk voor binnen, op regenachtige dagen of wanneer je even weg bent.",
    ],
    features: [
      "Schuifdekseltjes en een draaibare middenschijf",
      "Voor brokjes of snoepjes",
      "Speelse uitdaging bij elke maaltijd",
    ],
    images: [
      { src: "/products/puzzle-feeder.jpg", alt: "Smart Feeding Puzzle met schuifdekseltjes en draaischijf, gevuld met brokjes" },
      { src: "/products/puzzle-feeder-sfeer.jpg", alt: "Shiba kijkt toe terwijl de Smart Feeding Puzzle gevuld wordt" },
    ],
    options: [],
    variants: [{ id: "v-fp-default", options: {}, available: true }],
    bestseller: true,
    source: pending,
  },
  {
    id: "p-grooming-kit",
    slug: "complete-grooming-kit",
    name: "Complete Grooming Kit",
    category: "verzorging",
    price: 4499,
    searchTerm: "Self Cleaning Dog Grooming Kit",
    shortDescription: "Alles voor een verzorgde vacht, thuis.",
    description: [
      "Een complete verzorgingsset met een zelfreinigende borstel, kammen voor dagelijks borstelen en klitten, een nagelknipper en vijl, een schaar voor het bijwerken en siliconen badhandschoenen.",
      "Alles wordt netjes opgeborgen in een handig etui. De blauwe set bevat daarnaast een badborstel met shampoodispenser en borstelhandschoenen.",
    ],
    features: [
      "Zelfreinigende borstel, ontklitkam, metalen kam en vlooienkam",
      "Nagelknipper, nagelvijl en schaar",
      "Rubberen badborstel en siliconen badhandschoenen",
      "Opbergetui",
    ],
    images: [
      { src: "/products/grooming-kit-roze.jpg", alt: "Roze Complete Grooming Kit: borstels, kammen, nagelknipper, schaar, badhandschoenen en etui" },
      { src: "/products/grooming-kit-blauw.jpg", alt: "Blauwe Complete Grooming Kit met extra badborstel en borstelhandschoenen" },
    ],
    options: [{ name: "Uitvoering", values: ["Roze (10-delig)", "Blauw (12-delig)"] }],
    variants: [
      { id: "v-gk-roze", options: { Uitvoering: "Roze (10-delig)" }, imageIndex: 0, available: true },
      { id: "v-gk-blauw", options: { Uitvoering: "Blauw (12-delig)" }, imageIndex: 1, available: true },
    ],
    bestseller: true,
    source: pending,
  },
  {
    id: "p-car-seat-cover",
    slug: "waterproof-car-seat-cover",
    name: "Waterproof Car Seat Cover",
    category: "onderweg",
    price: 4999,
    searchTerm: "Waterproof Dog Car Seat Cover",
    shortDescription: "Beschermt je achterbank tegen haren, modder en natte poten.",
    description: [
      "Een waterafstotende beschermhoes voor de achterbank die je auto proper houdt na elke wandeling. De hoes wordt aan de hoofdsteunen bevestigd.",
      "Na de rit neem je de hoes eenvoudig uit om ze uit te kloppen of schoon te maken.",
    ],
    features: [
      "Waterafstotend",
      "Bevestiging aan de hoofdsteunen",
      "Beschermt zitting en rugleuning",
      "Eenvoudig te verwijderen en te reinigen",
    ],
    images: [
      { src: "/products/car-seat-cover.svg", alt: "Illustratie van de Waterproof Car Seat Cover" },
      { src: "/products/car-seat-cover-alt.svg", alt: "Illustratie van de Waterproof Car Seat Cover, detail" },
    ],
    options: [],
    variants: [{ id: "v-csc-default", options: {}, available: true }],
    bestseller: true,
    source: pending,
  },
  {
    id: "p-comfort-blanket",
    slug: "waterproof-comfort-blanket",
    name: "Waterproof Comfort Blanket",
    category: "comfort",
    price: 3999,
    searchTerm: "Waterproof Dog Blanket",
    shortDescription: "Een zachte beschermdeken voor bank, bed of hondenmand.",
    description: [
      "Een zachte deken met een waterafstotende laag, zodat natte poten en kleine ongelukjes niet doordringen tot je meubels.",
      "Leg hem op de bank, het bed of in de hondenmand.",
    ],
    features: ["Waterafstotende onderlaag", "Zachte bovenzijde", "Voor bank, bed en hondenmand"],
    images: [
      { src: "/products/blanket.svg", alt: "Illustratie van de Waterproof Comfort Blanket" },
      { src: "/products/blanket-alt.svg", alt: "Illustratie van de Waterproof Comfort Blanket, opgevouwen" },
    ],
    options: [],
    variants: [{ id: "v-wcb-default", options: {}, available: true }],
    bestseller: false,
    source: pending,
  },
];
