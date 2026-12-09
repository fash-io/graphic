import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import InteriorHeader from "@/components/interior-header";
import Price from "@/components/price";
import { catalog } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop VOL. 001 | GRAPHIC.",
  description: "Shop the four original graphic T-shirts in GRAPHIC. VOL. 001.",
};

export default function ShopPage() {
  return (
    <main className="overflow-hidden bg-paper">
      <InteriorHeader
        label="Shop navigation"
        links={[
          { label: "Archive", href: "/archive" },
          { label: "Creators", href: "/creators" },
          { label: "About", href: "/about" },
        ]}
      />
      <header className="relative flex min-h-[430px] flex-col justify-end bg-ink px-[4.2%] py-[70px] text-paper max-md:min-h-[380px] max-md:px-[5%] max-md:py-14.5">
        <p className="mb-5 text-[9px] tracking-[.12em] text-[#aaa79e]">
          VOL. 001 / LAUNCH COLLECTION
        </p>
        <h1 className="font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
          Shop the
          <br />
          good stuff.
        </h1>
        <span className="absolute bottom-[70px] right-[4.2%] text-[9px] tracking-[.12em] max-md:bottom-14.5 max-md:right-[5%]">
          04 designs / XS–XXL
        </span>
      </header>
      <section
        className="grid min-h-[70px] grid-cols-[1fr_2fr_1fr] items-center border-b border-ink px-[4.2%] text-[9px] uppercase tracking-[.08em] max-md:min-h-15 max-md:grid-cols-[1fr_auto] max-md:px-[5%]"
        aria-label="Collection information"
      >
        <span>All designs</span>
        <p className="text-center normal-case tracking-normal text-[#706d66] max-md:hidden">
          One oversized unisex fit. Final measurements pending approved sample.
        </p>
        <span className="text-right">Newest first</span>
      </section>
      <section
        className="grid grid-cols-12 gap-5.5 px-[4.2%] pb-25 pt-[70px] max-md:grid-cols-2 max-md:gap-x-2 max-md:gap-y-6 max-md:px-[5%] max-md:pb-[70px] max-md:pt-12"
        aria-label="VOL. 001 products"
      >
        {catalog.map((product, index) => (
          <article
            className={`col-span-3 max-md:col-span-1 ${index % 2 === 1 ? "mt-[46px] max-md:mt-7" : ""}`}
            key={product.slug}
          >
            <Link
              href={`/products/${product.slug}`}
              className="group relative block aspect-[3/4] overflow-hidden bg-[#dedbd3]"
              aria-label={`View ${product.name}`}
            >
              <Image
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="(max-width: 760px) 50vw, 33vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
              />
              <span className="absolute left-2.5 top-2.5 border border-ink bg-paper px-2 py-1.75 text-[9px]">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="absolute bottom-2.5 left-2.5 right-2.5 flex min-h-11 translate-y-2 items-center justify-between bg-paper px-3 text-[9px] uppercase tracking-[.08em] opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-md:hidden">
                Choose size <ArrowRight size={16} />
              </span>
            </Link>
            <div className="mt-3 flex justify-between gap-2.5 border-t border-ink pt-3 max-md:block">
              <div>
                <p className="mb-1 text-[8px] uppercase tracking-[.08em] text-[#706d66]">
                  {product.creator}
                </p>
                <h2 className="text-sm max-md:min-h-8.5 max-md:text-[13px]">
                  {product.name}
                </h2>
              </div>
              <strong className="whitespace-nowrap text-xs max-md:mt-1.5 max-md:block">
                <Price usd={product.priceUsd} showUsd={false} />
              </strong>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
