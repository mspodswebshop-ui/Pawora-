import type { ReactNode } from "react";

export function ContentPage({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <div className="container-page pb-24 pt-10 md:pt-16">
      <header className="max-w-3xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-3 font-display text-5xl leading-[1.05] md:text-6xl">{title}</h1>
        {intro && <p className="mt-5 text-lg leading-relaxed text-navy/70">{intro}</p>}
      </header>
      <div className="prose-pawora mt-10 max-w-3xl">{children}</div>
    </div>
  );
}

/** Zichtbare melding dat juridische teksten nog gecontroleerd moeten worden. */
export function DraftNotice() {
  return (
    <p role="note" className="!mt-0 mb-8 rounded-2xl border border-navy/20 px-5 py-4 text-sm">
      Deze tekst is een sjabloon. Laat ze vóór livegang nakijken en vul de bedrijfsgegevens aan.
    </p>
  );
}
