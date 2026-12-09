import Link from "next/link";
import { media, shipping } from "@/config/site";
import { getBestsellers } from "@/lib/catalog";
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

export default async function HomePage() {
  const bestsellers = await getBestsellers();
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
          <div className="flex min-h-[78svh] flex-col justify-end p-7 text-cream sm:p-10 md:min-h-[640px] md:justify-center md:p-16 lg:p-20">
            <p className="eyebrow animate-fade-up !text-cream/75">PAWORA · Premium dog accessories</p>
            <h1 className="mt-4 max-w-xl animate-fade-up font-display text-[2.75rem] leading-[1.02] [animation-delay:120ms] sm:text-6xl lg:text-7xl">
              Everything Your Dog Needs.
            </h1>
            <p className="mt-5 max-w-md animate-fade-up text-lg leading-relaxed text-cream/85 [animation-delay:240ms]">
              Discover premium accessories designed for happier adventures.
            </p>
            <div className="mt-8 animate-fade-up [animation-delay:360ms]">
              <Link href="/shop" className="btn btn-light group">
                Shop Collection
                <ArrowIcon width={18} height={18} className="transition-transform duration-500 group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICE-BALK */}
      <section aria-label="Service" className="container-page">
        <ul className="grid gap-4 py-10 text-sm sm:grid-cols-3 md:py-12">
          <li className="flex items-center gap-3"><TruckIcon /><span>Levering in België en Nederland</span></li>
          {shipping.freeFrom !== null && (
            <li className="flex items-center gap-3"><TruckIcon /><span>Gratis verzending vanaf {formatPrice(shipping.freeFrom)}</span></li>
          )}
          <li className="flex items-center gap-3"><ReturnIcon /><span>{shipping.returnDays} dagen bedenktijd</span></li>
        </ul>
      </section>

      {/* BESTSELLERS */}
      <section aria-labelledby="bestsellers" className="container-page py-12 md:py-20">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Collectie</p>
            <h2 id="bestsellers" className="mt-3 font-display text-4xl md:text-5xl">Bestsellers</h2>
          </div>
          <Link href="/shop" className="group inline-flex items-center gap-2 font-medium">
            Bekijk alle producten
            <ArrowIcon width={18} height={18} className="transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
        </Reveal>
        <div className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 lg:grid-cols-4">
          {bestsellers.map((p, i) => (
            <div key={p.id} className={`w-[78%] shrink-0 snap-start sm:w-[45%] md:w-auto ${i === 0 && bestsellers.length % 2 === 1 ? "lg:col-span-2 lg:row-span-2" : ""}`}>
              <Reveal delay={i * 80} className="h-full">
                <ProductCard product={p} priority={i < 2} />
              </Reveal>
            </div>
          ))}
        </div>
      </section>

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
    </>
  );
}
