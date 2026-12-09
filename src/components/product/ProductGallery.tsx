"use client";

import type { ProductImage } from "@/lib/catalog/types";
import { SmartImage } from "@/components/ui/SmartImage";
import { useProductView } from "./ProductView";

export function ProductGallery({ images }: { images: ProductImage[] }) {
  const { active, setActive } = useProductView();
  const current = images[active] ?? images[0];
  return (
    <div className="flex flex-col gap-4 md:flex-row-reverse">
      <div className="relative aspect-square flex-1 overflow-hidden rounded-[2rem] bg-navy/5">
        {images.map((img, i) => (
          <SmartImage
            key={img.src}
            src={img.src}
            alt={img.alt}
            fill
            priority={i === 0}
            sizes="(min-width: 1024px) 50vw, 100vw"
            className={`object-cover transition-opacity duration-700 ease-[var(--ease-premium)] ${i === active ? "opacity-100" : "opacity-0"}`}
            aria-hidden={i !== active}
          />
        ))}
        <span className="sr-only" aria-live="polite">{current.alt}</span>
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 md:flex-col" role="tablist" aria-label="Productfoto's">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`Foto ${i + 1} tonen`}
              onClick={() => setActive(i)}
              className={`relative h-20 w-20 overflow-hidden rounded-2xl transition md:h-24 md:w-24 ${
                i === active ? "ring-2 ring-navy ring-offset-2 ring-offset-cream" : "opacity-70 hover:opacity-100"
              }`}
            >
              <SmartImage src={img.src} alt="" fill sizes="96px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
