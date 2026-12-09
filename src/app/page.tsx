import Link from "next/link";
import Image from "next/image";
import { media, shipping } from "@/config/site";
import { getBestsellers, getCategories, getProducts } from "@/lib/catalog";
import { faqs } from "@/data/faqs";
import { formatPrice } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";
import { ArrowIcon, ChatIcon, CursorIcon, ReturnIcon, SparkIcon, ToolIcon, TruckIcon } from "@/components/ui/icons";

export const metadata = { alternates: { canonical: "/" } };

const reasons = [
  {
    icon: SparkIcon,
    title: "Zorgvuldig geselecteerde producten",
    text: "We kiezen bewust voor een kleine collectie. Elk product moet iets toevoegen aan het dagelijkse leven met je hond.",
  },
  {
    icon: ToolIcon,
    title: "Praktische accessoires",
    text: "Geen gadgets, wel accessoires die je echt gebruikt: in de auto, aan tafel, in huis en tijdens de verzorging.",
  },
  {
    icon: CursorIcon,
    title: "Gebruiksvriendelijk bestellen",
    text: "Een overzichtelijke shop, duidelijke prijzen inclusief btw en een eenvoudige checkout. Zonder verrassingen.",
  },
  {
    icon: ChatIcon,
    title: "Klantenservice",
    text: "Een vraag over je bestelling of een product? Neem contact op, we helpen je persoonlijk verder.",
  },
];

/** Sfeerbeeld per categorie (eigen productfoto's). */
const categoryImages: Record<string, { src: string; alt: string; text: string }> = {
  onderweg: {
    src: "/products/car-lounge-beige-koffer-v2.jpg",
    alt: "Hond in de PAWORA Car Lounge in de koffer van een auto",
    text: "Comfortabel in de auto en makkelijk op wandel.",
  },
  "eten-drinken": {
    src: "/products/puzzle-feeder-sfeer.jpg",
    alt: "Hond eet uit de Smart Feeding Puzzle",
    text: "Maak van elke maaltijd een spelletje.",
  },
  verzorging: {
    src: "/products/grooming-kit-blauw-v2.jpg",
    alt: "De blauwe uitvoering van de Complete Grooming Kit",
    text: "Alles voor een verzorgde vacht.",
  },
};

export default async function HomePage() {
  const [bestsellers, categories, products] = await Promise.all([getBestsellers(), getCategories(), getProducts()]);
  const spotlight = products.find((p) => p.slug === "car-lounge-autobed-voor-honden");

  const service = [
    { icon: TruckIcon, title: "Levering in België en Nederland", text: `Verwacht binnen ${shipping.deliveryEstimate}` },
    ...(shipping.freeFrom !== null
      ? [{ icon: TruckIcon, title: `Gratis verzending vanaf ${formatPrice(shipping.freeFrom)}`, text: `Daaronder ${formatPrice(shipping.standardCost)}` }]
      : []),
    { icon: ReturnIcon, title: `${shipping.returnDays} dagen bedenktijd`, text: "Retour eenvoudig aanmelden" },
    { icon: ChatIcon, title: "Persoonlijke klantenservice", text: "Antwoord binnen 1 à 2 werkdagen" },
  ];

  return (
    <>
      {/* HERO */}
      <section className="container-page pt-2 md:pt-4">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-navy md:rounded-[2.5rem]">
          <SmartImage
            src={media.hero}
            alt="Een blije hond buiten in het gras"
            fill
            priority
            sizes="(min-width: 1280px) 1280px, 100vw"
            className="-z-10 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/90 via-navy/45 to-navy/10 md:bg-gradient-to-r md:from-navy/85 md:via-navy/40 md:to-transparent" />
          <div className="flex min-h-[78svh] flex-col justify-end p-7 text-cream sm:p-10 md:min-h-[680px] md:justify-center md:p-16 lg:p-20">
            <p className="eyebrow animate-fade-up !text-cream/75">PAWORA · Premium accessoires voor honden</p>
            <h1 className="mt-4 max-w-xl animate-fade-up font-display text-[2.75rem] leading-[1.02] [animation-delay:120ms] sm:text-6xl lg:text-7xl">
              Everything Your Dog Needs.
            </h1>
            <p className="mt-5 max-w-md animate-fade-up text-lg leading-relaxed text-cream/85 [animation-delay:240ms]">
              Discover premium accessories designed for happier adventures.
            </p>
            <div className="mt-8 flex animate-fade-up flex-wrap items-center gap-3 [animation-delay:360ms]">
              <Link href="/shop" className="btn btn-light group">
                Bekijk de collectie
                <ArrowIcon width={18} height={18} className="transition-transform duration-500 group-hover:translate-x-1" />
              </Link>
              <Link href="#bestsellers" className="btn border border-cream/35 text-cream hover:border-cream">
                Bestsellers
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICE-BALK */}
      <section aria-label="Service" className="container-page">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.5rem] bg-navy/10 my-6 md:my-8 lg:grid-cols-4">
          {service.map((s) => (
            <li key={s.title} className="flex items-start gap-3 bg-cream p-5 md:p-6">
              <span className="mt-0.5 shrink-0"><s.icon /></span>
              <span>
                <span className="block text-sm font-semibold leading-snug">{s.title}</span>
                <span className="mt-1 block text-xs text-navy/60">{s.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* CATEGORIEËN */}
      <section aria-labelledby="categorieen" className="container-page py-12 md:py-16">
        <Reveal>
          <p className="eyebrow">Ontdek</p>
          <h2 id="categorieen" className="mt-3 font-display text-4xl md:text-5xl">Shop per categorie</h2>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-6">
          {categories.map((c, i) => {
            const img = categoryImages[c.slug];
            const count = products.filter((p) => p.category === c.slug).length;
            return (
              <Reveal key={c.slug} delay={i * 90}>
                <Link
                  href={`/shop?categorie=${c.slug}`}
                  className="group relative block aspect-[5/4] overflow-hidden rounded-[2rem] bg-navy md:aspect-[4/5]"
                >
                  {img && (
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover transition duration-700 ease-[var(--ease-premium)] group-hover:scale-[1.04]"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-cream md:p-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/70">
                      {count} {count === 1 ? "product" : "producten"}
                    </p>
                    <h3 className="mt-2 font-display text-3xl">{c.name}</h3>
                    {img && <p className="mt-2 text-sm text-cream/80">{img.text}</p>}
                    <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">
                      Ontdek
                      <ArrowIcon width={16} height={16} className="transition-transform duration-500 group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* BESTSELLERS */}
      <section aria-labelledby="bestsellers" id="bestsellers" className="container-page scroll-mt-24 py-12 md:py-20">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Collectie</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Bestsellers</h2>
          </div>
          <Link href="/shop" className="group inline-flex items-center gap-2 font-medium">
            Bekijk alle producten
            <ArrowIcon width={18} height={18} className="transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
        </Reveal>
        <div className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-4">
          {bestsellers.map((p, i) => (
            <div key={p.id} className={`w-[82%] shrink-0 snap-start sm:w-[46%] md:w-auto ${i === 0 && bestsellers.length % 2 === 1 ? "lg:col-span-2 lg:row-span-2" : ""}`}>
              <Reveal delay={i * 80} className="h-full">
                <ProductCard product={p} priority={i < 2} />
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      {/* UITGELICHT PRODUCT */}
      {spotlight && (
        <section aria-labelledby="uitgelicht" className="container-page pb-20 md:pb-28">
          <div className="grid overflow-hidden rounded-[2rem] bg-white/60 ring-1 ring-navy/[0.06] md:grid-cols-2 md:rounded-[2.5rem]">
            <Reveal className="relative aspect-square md:aspect-auto md:min-h-[560px]">
              <Image
                src={spotlight.images[2]?.src ?? spotlight.images[0].src}
                alt={spotlight.images[2]?.alt ?? spotlight.images[0].alt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </Reveal>
            <Reveal delay={120} className="flex flex-col justify-center p-8 md:p-14">
              <p className="eyebrow">Uitgelicht</p>
              <h2 id="uitgelicht" className="mt-3 font-display text-4xl leading-tight md:text-5xl">{spotlight.name}</h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-navy/75">{spotlight.shortDescription}</p>
              <ul className="mt-7 space-y-3">
                {spotlight.features.slice(0, 3).map((f) => (
                  <li key={f} className="flex gap-3 text-navy/85">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-navy" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap items-center gap-5">
                <Link href={`/shop/${spotlight.slug}`} className="btn btn-primary group">
                  Nu kopen
                  <ArrowIcon width={18} height={18} className="transition-transform duration-500 group-hover:translate-x-1" />
                </Link>
                <p className="font-display text-2xl tabular-nums">{formatPrice(spotlight.price)}</p>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* WAAROM PAWORA */}
      <section aria-labelledby="waarom" className="bg-navy text-cream">
        <div className="container-page py-20 md:py-28">
          <Reveal className="max-w-2xl">
            <p className="eyebrow !text-cream/60">Onze belofte</p>
            <h2 id="waarom" className="mt-3 font-display text-4xl md:text-5xl">Waarom PAWORA?</h2>
          </Reveal>
          <ul className="mt-14 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((r, i) => (
              <li key={r.title}>
                <Reveal delay={i * 90}>
                  <span className="grid h-14 w-14 place-items-center rounded-full bg-cream/10">
                    <r.icon />
                  </span>
                  <h3 className="mt-6 font-display text-xl">{r.title}</h3>
                  <p className="mt-3 leading-relaxed text-cream/70">{r.text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* VERHAAL */}
      <section className="container-page grid items-center gap-10 py-20 md:grid-cols-2 md:gap-16 md:py-28">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-navy">
            <SmartImage src={media.about} alt="Twee honden die samen door het gras rennen" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        </Reveal>
        <Reveal delay={120}>
          <p className="eyebrow">Over PAWORA</p>
          <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">Gemaakt voor elk avontuur met je hond.</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-navy/75">
            Van een rit naar het strand tot een rustige avond in de zetel: PAWORA brengt accessoires samen die het
            leven met je hond eenvoudiger en aangenamer maken.
          </p>
          <Link href="/over-ons" className="btn btn-outline mt-8">Lees ons verhaal</Link>
        </Reveal>
      </section>

      {/* VEELGESTELDE VRAGEN */}
      <section aria-labelledby="faq" className="border-t border-navy/10">
        <div className="container-page grid gap-10 py-20 md:grid-cols-[1fr_1.4fr] md:gap-16 md:py-28">
          <Reveal>
            <p className="eyebrow">Goed om te weten</p>
            <h2 id="faq" className="mt-3 font-display text-4xl leading-tight md:text-5xl">Veelgestelde vragen</h2>
            <p className="mt-5 max-w-sm leading-relaxed text-navy/70">
              Staat je vraag er niet bij? Onze klantenservice helpt je graag verder.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/veelgestelde-vragen" className="btn btn-outline">Alle vragen</Link>
              <Link href="/contact" className="btn btn-primary">Contact</Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="divide-y divide-navy/10 border-y border-navy/10">
              {faqs.slice(0, 5).map((f) => (
                <details key={f.q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-lg [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full ring-1 ring-navy/15 transition group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 max-w-xl leading-relaxed text-navy/70">{f.a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
