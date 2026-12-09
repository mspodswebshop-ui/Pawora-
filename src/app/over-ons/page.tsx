import type { Metadata } from "next";
import Link from "next/link";
import { media } from "@/config/site";
import { Reveal } from "@/components/ui/Reveal";
import { SmartImage } from "@/components/ui/SmartImage";

export const metadata: Metadata = {
  title: "Over ons",
  description: "PAWORA brengt premium accessoires voor honden samen, zorgvuldig geselecteerd voor hondenbezitters in België en Nederland.",
  alternates: { canonical: "/over-ons" },
};

const values = [
  { title: "Minder, maar beter", text: "Een compacte collectie waarin elk product een duidelijke functie heeft." },
  { title: "Eerlijk", text: "Duidelijke prijzen inclusief btw, zonder kunstmatige kortingen of druk om snel te kopen." },
  { title: "Dichtbij", text: "Een klantenservice die je persoonlijk verder helpt, voor en na je bestelling." },
];

export default function AboutPage() {
  return (
    <div className="pb-24">
      <section className="container-page pt-10 md:pt-16">
        <p className="eyebrow">Over ons</p>
        <h1 className="mt-3 max-w-4xl font-display text-5xl leading-[1.05] md:text-7xl">
          Voor hondenbezitters die het beste willen voor hun hond.
        </h1>
      </section>

      <section className="container-page mt-12 md:mt-16">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[2rem] bg-navy md:aspect-[21/9] md:rounded-[2.5rem]">
          <SmartImage src={media.about} alt="Twee honden die samen door het gras rennen" fill sizes="100vw" className="object-cover" />
        </div>
      </section>

      <section className="container-page mt-16 grid gap-10 md:mt-24 md:grid-cols-12">
        <Reveal className="md:col-span-5">
          <h2 className="font-display text-3xl md:text-4xl">Ons verhaal</h2>
        </Reveal>
        <Reveal delay={100} className="space-y-5 text-lg leading-relaxed text-navy/80 md:col-span-7">
          <p>
            PAWORA is ontstaan uit een eenvoudige vraag: waarom is het zo moeilijk om accessoires voor je hond te vinden
            die praktisch zijn én er goed uitzien?
          </p>
          <p>
            Daarom brengen we een zorgvuldig geselecteerde collectie samen voor de momenten die ertoe doen: onderweg, aan
            tafel, in huis en tijdens de verzorging. We werken samen met geselecteerde leveranciers, waardoor producten
            rechtstreeks vanuit hun magazijn naar jou verzonden worden.
          </p>
          <p>We leveren in België en Nederland.</p>
        </Reveal>
      </section>

      <section className="container-page mt-20 md:mt-28">
        <ul className="grid gap-6 md:grid-cols-3">
          {values.map((v, i) => (
            <li key={v.title}>
              <Reveal delay={i * 90} className="h-full rounded-[2rem] bg-navy p-8 text-cream md:p-10">
                <h3 className="font-display text-2xl">{v.title}</h3>
                <p className="mt-3 leading-relaxed text-cream/75">{v.text}</p>
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="mt-16 text-center">
          <Link href="/shop" className="btn btn-primary">Bekijk de collectie</Link>
        </div>
      </section>
    </div>
  );
}
