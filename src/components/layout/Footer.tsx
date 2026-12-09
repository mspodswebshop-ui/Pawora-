import Link from "next/link";
import { footerLinks, nav, site } from "@/config/site";
import { Logo } from "@/components/ui/Logo";

export function Footer() {
  return (
    <footer className="mt-auto bg-navy text-cream">
      <div className="container-page grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Logo />
          <p className="mt-5 max-w-sm leading-relaxed text-cream/70">
            Premium accessoires voor honden, zorgvuldig geselecteerd voor hondenbezitters in België en Nederland.
          </p>
          <a href={`mailto:${site.contact.email}`} className="mt-6 inline-block text-cream underline-offset-4 hover:underline">
            {site.contact.email}
          </a>
        </div>
        <nav aria-label="Winkel" className="md:col-span-3">
          <h2 className="eyebrow !text-cream/50">Winkel</h2>
          <ul className="mt-5 space-y-3">
            {[...nav, { href: "/winkelmandje", label: "Winkelmandje" }].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-cream/80 transition hover:text-cream">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Klantenservice" className="md:col-span-4">
          <h2 className="eyebrow !text-cream/50">Klantenservice</h2>
          <ul className="mt-5 space-y-3">
            {footerLinks.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-cream/80 transition hover:text-cream">{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-cream/10">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-cream/55 md:flex-row md:justify-between">
          <p>© {site.name}. Alle rechten voorbehouden.</p>
          <p>Levering in België en Nederland</p>
        </div>
      </div>
    </footer>
  );
}
