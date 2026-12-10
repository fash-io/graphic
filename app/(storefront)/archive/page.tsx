import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Archive | GRAPHIC.",
  description: "The original release archive for GRAPHIC. volumes.",
};

export default function ArchivePage() {
  return (
    <main className="overflow-hidden bg-paper">

      <section className="flex min-h-102.5 flex-col justify-end border-b border-ink px-[4.2%] py-17.5 max-md:min-h-82.5 max-md:px-[5%] max-md:py-14.5">
        <p className="mb-6 text-[9px] tracking-[.13em]">
          GRAPHIC. / THE RECORD
        </p>
        <h1 className="font-display text-[clamp(64px,8vw,118px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(52px,14vw,72px)]">
          Every volume
          <br />
          keeps its place.
        </h1>
      </section>

      <article className="grid min-h-155 grid-cols-[58%_42%] max-md:grid-cols-1">
        <div className="relative min-h-155 max-md:min-h-107.5">
          <Image
            src="/graphic-campaign.png"
            alt="GRAPHIC. VOL. 001 campaign artwork"
            fill
            sizes="(max-width: 760px) 100vw, 58vw"
            priority
          />
          <span className="absolute left-4.5 top-4.5 border border-ink bg-paper px-2.5 py-2 text-[9px]">
            Active / 2026
          </span>
        </div>
        <div className="flex flex-col items-start justify-center bg-purple px-[10%] py-17.5 text-paper max-md:min-h-107.5 max-md:px-[7%] max-md:py-12">
          <p className="mb-5.5 text-[9px] font-bold uppercase tracking-[.16em]">
            VOL. 001 / 2026
          </p>
          <h2 className="mb-6 font-display text-[clamp(54px,6vw,88px)] font-normal leading-[.88] tracking-[-.06em] max-md:text-[clamp(52px,14vw,72px)]">
            The beginning.
          </h2>
          <p className="mb-8 max-w-130 text-base leading-relaxed">
            The world is the designer. This is just the beginning. Four original
            graphics, made to be worn rather than explained.
          </p>
          <Link
            href="/shop"
            className="inline-flex min-h-13 items-center justify-between gap-9 border border-current bg-ink px-5 text-[11px] font-bold uppercase tracking-[.08em] transition-transform hover:-translate-y-0.75"
          >
            Shop VOL. 001 <ArrowRight size={17} />
          </Link>
        </div>
      </article>

      <section
        className="px-[4.2%] py-22.5 max-md:px-[5%] max-md:py-15.5"
        aria-labelledby="archive-designs-title"
      >
        <header className="mb-6 flex items-end justify-between border-b border-ink pb-4.5 max-md:block">
          <div>
            <p className="mb-4 text-[9px] tracking-[.12em]">THE FIRST PRINTS</p>
            <h2
              id="archive-designs-title"
              className="font-display text-[clamp(46px,6vw,82px)] font-normal leading-[.88] tracking-[-.06em] max-md:text-[clamp(48px,13vw,64px)]"
            >
              VOL. 001 designs
            </h2>
          </div>
        </header>
        <div className="grid grid-cols-4 gap-3.5 max-md:grid-cols-2 max-md:gap-x-2 max-md:gap-y-6">
          {catalog.map((product) => (
            <Link
              href={`/products/${product.slug}`}
              className="group"
              key={product.slug}
            >
              <div className="relative aspect-3/4 overflow-hidden bg-[#dedbd3]">
                <Image
                  src={product.image}
                  alt={product.imageAlt}
                  fill
                  sizes="(max-width: 760px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                />
              </div>
              <h3 className="mb-1 mt-3 text-sm">{product.name}</h3>
              <p className="text-[9px] tracking-[.08em] text-[#706d66]">
                {product.edition}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
