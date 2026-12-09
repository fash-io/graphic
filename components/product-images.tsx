"use client";

import Image from "next/image";
import { useState } from "react";

export type ProductImage = {
  src: string;
  alt: string;
  label: string;
  placeholder?: boolean;
};

function ProductImageContent({
  image,
  priority = false,
  sizes,
}: {
  image: ProductImage;
  priority?: boolean;
  sizes: string;
}) {
  return (
    <>
      <Image
        src={image.src}
        alt={image.alt}
        fill
        priority={priority}
        sizes={sizes}
        className={`object-cover ${image.placeholder ? "opacity-40 grayscale-[.35] contrast-[.82]" : ""}`}
      />
      {image.placeholder && (
        <span className="absolute left-1/2 top-1/2 z-2 w-max max-w-[80%] -translate-x-1/2 -translate-y-1/2 -rotate-3 border border-ink bg-paper px-3.5 py-3 text-center text-[10px] uppercase tracking-[.08em]">
          Photography pending
        </span>
      )}
      <span className="absolute bottom-3 left-3 z-2 border border-ink bg-paper px-2.5 py-2 text-[9px] tracking-[.08em]">
        {image.label}
      </span>
    </>
  );
}

export default function ProductImages({
  images,
  name,
}: {
  images: ProductImage[];
  name: string;
}) {
  const [largeImageIndex, setLargeImageIndex] = useState(0);

  if (images.length === 0) return null;

  if (images.length === 1) {
    return (
      <div
        className="relative aspect-[1.08] min-h-[680px] overflow-hidden bg-[#dedbd3] max-md:min-h-0 max-md:aspect-[4/5]"
        role="group"
        aria-label={`${name} product image`}
      >
        <ProductImageContent
          image={images[0]}
          priority
          sizes="(max-width: 760px) 100vw, 58vw"
        />
      </div>
    );
  }

  if (images.length === 2) {
    const smallImageIndex = largeImageIndex === 0 ? 1 : 0;

    return (
      <div
        className="grid min-h-[680px] grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-center gap-3 bg-[#dedbd3] max-md:min-h-0 max-md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] max-md:gap-2 max-md:p-2"
        role="group"
        aria-label={`${name} product images`}
      >
        <button
          type="button"
          onClick={() => setLargeImageIndex(smallImageIndex)}
          aria-label={`Swap the image sizes; ${images[largeImageIndex].label} is currently larger`}
          className="relative h-full min-h-[656px] overflow-hidden border-0 bg-transparent p-0 text-left transition-all duration-300 max-md:min-h-0 max-md:aspect-[4/5]"
        >
          <ProductImageContent
            image={images[largeImageIndex]}
            priority
            sizes="(max-width: 760px) 60vw, 38vw"
          />
        </button>
        <button
          type="button"
          onClick={() => setLargeImageIndex(smallImageIndex)}
          aria-label={`Swap the image sizes; ${images[largeImageIndex].label} is currently larger`}
          className="relative mx-auto aspect-4/5 rotate-12 scale-90 w-full max-w-[250px] overflow-hidden border-0 bg-transparent p-0 text-left transition-all duration-300 max-md:max-w-none"
        >
          <ProductImageContent
            image={images[smallImageIndex]}
            sizes="(max-width: 760px) 40vw, 20vw"
          />
        </button>
      </div>
    );
  }

  return (
    <div
      className="grid min-h-[680px] grid-cols-2 bg-[#dedbd3] max-md:min-h-0 max-md:gap-2 gap-3"
      role="group"
      aria-label={`${name} product images`}
    >
      {images.slice(0, 4).map((image, index) => (
        <div
          className="relative aspect-[4/5] overflow-hidden"
          key={`${image.label}-${index}`}
        >
          <ProductImageContent
            image={image}
            priority={index === 0}
            sizes="(max-width: 760px) 50vw, 29vw"
          />
        </div>
      ))}
    </div>
  );
}
