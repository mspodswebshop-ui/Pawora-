"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav } from "@/config/site";
import { useCartItems } from "@/lib/cart/store";
import { cartDrawer } from "@/lib/cart/ui-store";
import { BagIcon, CloseIcon, MenuIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";

export function Header() {
  const pathname = usePathname();
  const items = useCartItems();
  const count = items.reduce((s, i) => s + i.quantity, 0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Menu sluiten met Escape (en bij klikken op een link, zie onClick)
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-500 ${
        menuOpen ? "bg-cream shadow-[0_1px_0_rgba(23,43,58,0.08)]" : scrolled ? "bg-cream/95 shadow-[0_1px_0_rgba(23,43,58,0.08)] backdrop-blur" : "bg-cream"
      }`}
    >
      <div className="container-page flex h-[4.5rem] items-center justify-between">
        <button
          type="button"
          className="-ml-2 grid h-11 w-11 place-items-center rounded-full md:hidden"
          aria-label={menuOpen ? "Menu sluiten" : "Menu openen"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <Logo className="md:mr-10" />

        <nav aria-label="Hoofdnavigatie" className="hidden flex-1 md:block">
          <ul className="flex items-center gap-9 text-[0.95rem]">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="group relative py-2 font-medium"
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-navy transition-transform duration-500 ease-[var(--ease-premium)] ${
                      isActive(item.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          onClick={cartDrawer.open}
          className="-mr-2 flex h-11 items-center gap-3.5 rounded-full px-2 font-medium md:px-3"
          aria-label={`Winkelmandje, ${count} ${count === 1 ? "artikel" : "artikelen"}`}
        >
          <span className="relative">
            <BagIcon />
            {count > 0 && (
              <span className="absolute -right-2 -top-1.5 grid h-[1.15rem] min-w-[1.15rem] place-items-center rounded-full bg-navy px-1 text-[0.65rem] font-bold text-cream">
                {count}
              </span>
            )}
          </span>
          <span className="hidden text-[0.95rem] md:inline">Winkelmandje</span>
        </button>
      </div>

    </header>
      {/* Mobiel menu */}
      <div
        id="mobile-menu"
        hidden={!menuOpen}
        className="fixed inset-x-0 bottom-0 top-[4.5rem] z-50 overflow-y-auto bg-cream md:hidden"
      >
        <nav
          aria-label="Mobiele navigatie"
          className="container-page flex h-full flex-col pb-10 pt-6"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setMenuOpen(false)}
        >
          <ul className="space-y-1">
            {nav.map((item, i) => (
              <li key={item.href} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="block border-b border-navy/10 py-4 font-display text-3xl"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="animate-fade-up" style={{ animationDelay: `${nav.length * 60}ms` }}>
              <Link href="/winkelmandje" className="block border-b border-navy/10 py-4 font-display text-3xl">
                Winkelmandje {count > 0 && <span className="text-navy/50">({count})</span>}
              </Link>
            </li>
          </ul>
          <Link href="/shop" className="btn btn-primary mt-auto w-full">
            Bekijk de collectie
          </Link>
        </nav>
      </div>
    </>
  );
}
