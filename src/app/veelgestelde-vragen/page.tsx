import type { Metadata } from "next";
import Link from "next/link";
import { faqs } from "@/data/faqs";

export const metadata: Metadata = {
  title: "Veelgestelde vragen",
  description: "Antwoorden op veelgestelde vragen over bestellen, levering, retourneren en betalen bij PAWORA.",
  alternates: { canonical: "/veelgestelde-vragen" },
};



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
