import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/lib/catalog/types";
import { getCategoryName } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const [main, alt] = product.images;
  const isSvg = (s: string) => s.endsWith(".svg");
  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group block rounded-[2rem] bg-white/50 p-3 ring-1 ring-navy/[0.06] transition duration-500 ease-[var(--ease-premium)] hover:-translate-y-1 hover:bg-white/80 hover:shadow-[0_24px_50px_-28px_rgba(23,43,58,0.45)]"
    >
      <div className="relative aspect-square overflow-hidden rounded-[1.6rem] bg-navy/5">
        <Image
          src={main.src}
          alt={main.alt}
          fill
          priority={priority}
          unoptimized={isSvg(main.src)}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw"
          className="object-cover transition duration-700 ease-[var(--ease-premium)] group-hover:scale-[1.03]"
        />
        {alt && (
          <Image
            src={alt.src}
            alt=""
            fill
            unoptimized={isSvg(alt.src)}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw"
            className="object-cover opacity-0 transition duration-700 ease-[var(--ease-premium)] group-hover:opacity-100"
          />
        )}
      </div>
      <div className="px-3 pb-3 pt-5">
        <p className="eyebrow !text-[0.68rem]">{getCategoryName(product.category)}</p>
        <h3 className="mt-2 font-display text-xl leading-snug">{product.name}</h3>
        <div className="mt-3 flex items-center justify-between">
          <p className="font-semibold tabular-nums">{formatPrice(product.price)}</p>
          <span className="text-sm font-medium text-navy/60 transition group-hover:text-navy">Bekijken →</span>
        </div>
      </div>
    </Link>
  );
}
