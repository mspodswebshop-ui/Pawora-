import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { shipping, site } from "@/config/site";
import { getCategoryName, getProductBySlug, getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductPurchase } from "@/components/product/ProductPurchase";
import { ProductViewProvider } from "@/components/product/ProductView";
import { CheckIcon, ReturnIcon, TruckIcon } from "@/components/ui/icons";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product niet gevonden" };
  return {
    title: `${product.name} – ${product.searchTerm}`,
    description: `${product.searchTerm}: ${product.shortDescription} ${formatPrice(product.price)} incl. btw. Levering in België en Nederland.`,
    alternates: { canonical: `/shop/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      type: "website",
      images: [{ url: product.images[0].src, alt: product.images[0].alt }],
    },
    twitter: { card: "summary_large_image", images: [product.images[0].src] },
  };
}

export default async function ProductPage({ params }: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = (await getProducts()).filter((p) => p.id !== product.id).slice(0, 3);

  // Gestructureerde data zonder beoordelingen of voorraadclaims
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description.join(" "),
    image: product.images.map((i) => new URL(i.src, site.url).toString()),
    category: getCategoryName(product.category),
    brand: { "@type": "Brand", name: site.name },
    offers: {
      "@type": "Offer",
      price: (product.price / 100).toFixed(2),
      priceCurrency: "EUR",
      url: new URL(`/shop/${product.slug}`, site.url).toString(),
    },
  };

  return (
    <div className="container-page pb-24 pt-6 md:pt-10">
      <nav aria-label="Kruimelpad" className="text-sm text-navy/60">
        <ol className="flex flex-wrap gap-2">
          <li><Link href="/" className="hover:text-navy">Home</Link></li>
          <li aria-hidden>/</li>
          <li><Link href="/shop" className="hover:text-navy">Shop</Link></li>
          <li aria-hidden>/</li>
          <li aria-current="page" className="text-navy">{product.name}</li>
        </ol>
      </nav>

      <ProductViewProvider>
      <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-7">
          <ProductGallery images={product.images} />
        </div>

        <div className="lg:col-span-5 lg:pt-4">
          <p className="eyebrow">{getCategoryName(product.category)}</p>
          <h1 className="mt-3 font-display text-4xl leading-tight md:text-5xl">{product.name}</h1>
          <p className="mt-4 text-lg text-navy/75">{product.shortDescription}</p>

          <div className="mt-8">
            <ProductPurchase product={product} />
          </div>

          <div className="mt-10 space-y-4 border-t border-navy/10 pt-8">
            <h2 className="font-display text-2xl">Productbeschrijving</h2>
            {product.description.map((p) => (
              <p key={p} className="leading-relaxed text-navy/80">{p}</p>
            ))}
            <ul className="space-y-2 pt-2">
              {product.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <CheckIcon width={20} height={20} className="mt-0.5 shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 divide-y divide-navy/10 rounded-[1.75rem] bg-white/50 ring-1 ring-navy/[0.06]">
            <details className="group p-6" open>
              <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold">
                <TruckIcon /> Levering
                <span className="ml-auto transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <div className="mt-4 space-y-2 text-[0.95rem] leading-relaxed text-navy/75">
                <p>We leveren in België en Nederland. Verwachte levertijd: {shipping.deliveryEstimate}.</p>
                <p>
                  Verzendkosten: {formatPrice(shipping.standardCost)}
                  {shipping.freeFrom !== null && <>, gratis vanaf {formatPrice(shipping.freeFrom)}</>}.
                </p>
                <Link href="/verzendbeleid" className="inline-block underline underline-offset-4">Bekijk het verzendbeleid</Link>
              </div>
            </details>
            <details className="group p-6">
              <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold">
                <ReturnIcon /> Retourneren
                <span className="ml-auto transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <div className="mt-4 space-y-2 text-[0.95rem] leading-relaxed text-navy/75">
                <p>Je hebt {shipping.returnDays} dagen bedenktijd na ontvangst. Meld je retour aan via onze klantenservice.</p>
                <Link href="/retourbeleid" className="inline-block underline underline-offset-4">Bekijk het retourbeleid</Link>
              </div>
            </details>
          </div>
        </div>
      </div>

      </ProductViewProvider>

      <section aria-labelledby="meer" className="mt-24">
        <h2 id="meer" className="font-display text-3xl md:text-4xl">Ook interessant</h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((p) => (
            <li key={p.id}><ProductCard product={p} /></li>
          ))}
        </ul>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
