import type { Metadata } from "next";
import Link from "next/link";
import { shipping } from "@/config/site";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Veelgestelde vragen",
  description: "Antwoorden op veelgestelde vragen over bestellen, levering, retourneren en betalen bij PAWORA.",
  alternates: { canonical: "/veelgestelde-vragen" },
};

const faqs: { q: string; a: string }[] = [
  { q: "Naar welke landen leveren jullie?", a: "We leveren in België en Nederland." },
  {
    q: "Hoe lang duurt de levering?",
    a: `Onze producten worden rechtstreeks vanuit het magazijn van onze leverancier verzonden. De verwachte levertijd is ${shipping.deliveryEstimate}.`,
  },
  {
    q: "Wat kost de verzending?",
    a: `De verzendkosten bedragen ${formatPrice(shipping.standardCost)}${shipping.freeFrom !== null ? `; vanaf ${formatPrice(shipping.freeFrom)} is de verzending gratis` : ""}.`,
  },
  {
    q: "Kan ik mijn bestelling retourneren?",
    a: `Ja. Je hebt ${shipping.returnDays} dagen bedenktijd na ontvangst. Neem contact op met onze klantenservice om een retour aan te melden.`,
  },
  { q: "Worden mijn producten in één pakket geleverd?", a: "Niet altijd. Omdat producten rechtstreeks door onze leveranciers verzonden worden, kan een bestelling in meerdere pakketten aankomen." },
  { q: "Zijn de prijzen inclusief btw?", a: "Ja, alle prijzen op de website zijn inclusief btw." },
  { q: "Hoe kan ik jullie bereiken?", a: "Via het contactformulier of per e-mail. We helpen je zo snel mogelijk verder." },
];

export default function FaqPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <div className="container-page pb-24 pt-10 md:pt-16">
      <header className="max-w-3xl">
        <p className="eyebrow">Klantenservice</p>
        <h1 className="mt-3 font-display text-5xl md:text-6xl">Veelgestelde vragen</h1>
      </header>
      <div className="mt-10 max-w-3xl divide-y divide-navy/10 border-y border-navy/10">
        {faqs.map((f) => (
          <details key={f.q} className="group py-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-xl">
              {f.q}
              <span className="text-2xl transition duration-300 group-open:rotate-45" aria-hidden>+</span>
            </summary>
            <p className="mt-4 leading-relaxed text-navy/75">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-10 text-navy/75">
        Staat je vraag er niet tussen? <Link href="/contact" className="underline underline-offset-4">Neem contact op</Link>.
      </p>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
