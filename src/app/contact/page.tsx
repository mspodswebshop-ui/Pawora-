import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";
import { ContactForm } from "@/components/content/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Neem contact op met de klantenservice van PAWORA voor vragen over je bestelling of onze producten.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="container-page pb-24 pt-10 md:pt-16">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <p className="eyebrow">Contact</p>
          <h1 className="mt-3 font-display text-5xl leading-[1.05] md:text-6xl">We helpen je graag.</h1>
          <p className="mt-5 text-lg leading-relaxed text-navy/70">
            Een vraag over een product, je bestelling of een retour? Stuur ons een bericht. {site.contact.responseTime}
          </p>
          <dl className="mt-10 space-y-6">
            <div>
              <dt className="eyebrow">E-mail</dt>
              <dd className="mt-2"><a href={`mailto:${site.contact.email}`} className="text-lg underline-offset-4 hover:underline">{site.contact.email}</a></dd>
            </div>
            <div>
              <dt className="eyebrow">Snel antwoord</dt>
              <dd className="mt-2">Bekijk eerst de <Link href="/veelgestelde-vragen" className="underline underline-offset-4">veelgestelde vragen</Link>.</dd>
            </div>
          </dl>
        </div>
        <div className="lg:col-span-7">
          <div className="rounded-[2rem] bg-white/50 p-6 ring-1 ring-navy/[0.06] md:p-10">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
