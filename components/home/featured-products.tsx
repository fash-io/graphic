import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Price from "@/components/price";
import { catalog } from "@/lib/catalog";
import { getStandardTeePriceNgn } from "@/lib/pricing";
import { asc } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products as productRows } from '@/lib/db/schema'

export default async function FeaturedProducts() {
  let featuredProducts = catalog
  if (process.env.DATABASE_URL) {
    try {
      const standardPriceNgn = await getStandardTeePriceNgn()
      const rows = await db.select().from(productRows).orderBy(asc(productRows.id)).limit(4)
      if (!rows.length) throw new Error('No products are available in the database.')
      featuredProducts = rows.map((row) => ({ ...row, priceNgn: standardPriceNgn, creator: 'GRAPHIC. Studio' }))
    } catch (error) {
      console.error('Featured product query failed.', error)
      if (process.env.NODE_ENV !== 'development') throw error
    }
  } else if (process.env.NODE_ENV !== 'development') {
    throw new Error('DATABASE_URL is required to load the storefront catalogue.')
  }
  return (
    <section
      className="px-[4.2%] py-25 pb-27.5 max-md:px-[5%] max-md:py-17 max-md:pb-18"
      id="collection"
      aria-labelledby="shop-title"
    >
      <header className="mb-12 flex items-end justify-between max-md:mb-8">
        <div>
          <p className="mb-5.5 text-[10px] font-bold uppercase tracking-[0.16em]">
            VOL. 001 / THE COLLECTION
          </p>
          <h2
            id="shop-title"
            className="font-display text-[clamp(58px,7vw,104px)] font-normal leading-[.88] tracking-[-.07em] max-md:text-[clamp(50px,15vw,68px)]"
          >
            Shop the
            <br />
            good stuff.
          </h2>
        </div>
        <p className="mb-2 mr-[4%] text-xs leading-relaxed max-md:hidden">
          One fit. Oversized where it counts.
          <br />
          XS–XXL, subject to availability.
        </p>
      </header>
      <div className="grid grid-cols-12 items-start gap-5.5 max-[1000px]:gap-3.5 max-md:grid-cols-2 max-md:gap-x-2.25 max-md:gap-y-6">
        {featuredProducts.map((product, index) => (
          <article
            key={product.slug}
            className={`col-span-3 max-md:col-span-1 ${index === 0 || index === 3 ? "mt-12 max-md:mt-0" : index === 2 ? "mt-6 max-md:mt-0" : index === 1 ? "max-md:mt-7" : ""}`}
          >
            <Link
              href={`/products/${product.slug}`}
              className="group relative block aspect-3/4 overflow-hidden bg-[#dedbd3] max-md:aspect-[3/4.15]"
              aria-label={`View ${product.name}`}
            >
              <Image
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
              />
              <span className="absolute left-3 top-3 z-2 bg-ink px-2.25 py-1.75 text-[9px] tracking-[.08em] text-paper max-md:left-1.75 max-md:top-1.75 max-md:px-1.75 max-md:py-1.25 max-md:text-[8px]">
                G#{String(index + 1).padStart(3, "0")}
              </span>
              <span className="absolute bottom-3 left-3 right-3 z-2 flex min-h-11 translate-y-2 items-center justify-between bg-paper px-3.5 text-[10px] uppercase tracking-[.08em] opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-md:hidden">
                View piece <ArrowRight size={14} />
              </span>
            </Link>
            <div className="flex justify-between gap-3 pt-3.5 max-md:block">
              <div>
                <p className="mb-1 text-[9px] uppercase tracking-[.08em] text-[#706d66] max-md:text-[8px]">
                  {product.creator}
                </p>
                <h3 className="text-sm leading-tight max-md:min-h-8.75 max-md:text-[13px]">
                  {product.name}
                </h3>
              </div>
              <strong className="shrink-0 text-xs max-md:mt-1.5 max-md:block">
                <Price ngn={product.priceNgn} />
              </strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
