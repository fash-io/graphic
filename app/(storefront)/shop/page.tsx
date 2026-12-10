import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Price from "@/components/price";
import { catalog } from "@/lib/catalog";
import { asc, desc } from 'drizzle-orm'
import { db } from '@/lib/db'
import { products as productRows } from '@/lib/db/schema'
import { getStandardTeePriceNgn } from '@/lib/pricing'

export const metadata: Metadata = {
  title: "Shop VOL. 001 | GRAPHIC.",
  description: "Shop the four original graphic T-shirts in GRAPHIC. VOL. 001.",
};

type ShopPageProps = { searchParams: Promise<{ sort?: string }> }

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams
  const sort = params.sort === 'price-low' ? 'price-low'
    : params.sort === 'price-high' ? 'price-high'
      : params.sort === 'name' ? 'name'
        : 'newest'
  let shopProducts = catalog
  if (process.env.DATABASE_URL) {
    try {
      const standardPriceNgn = await getStandardTeePriceNgn()
      const rows = sort === 'price-low'
        ? await db.select().from(productRows).orderBy(asc(productRows.priceNgn))
        : sort === 'price-high'
          ? await db.select().from(productRows).orderBy(desc(productRows.priceNgn))
          : sort === 'name'
            ? await db.select().from(productRows).orderBy(asc(productRows.name))
            : await db.select().from(productRows).orderBy(desc(productRows.id))
      if (!rows.length) throw new Error('No products are available in the database.')
      shopProducts = rows.map((row) => ({ ...row, priceNgn: standardPriceNgn, creator: 'GRAPHIC. Studio' }))
    } catch (error) {
      console.error('Shop product query failed.', error)
      if (process.env.NODE_ENV !== 'development') throw error
    }
  }
  if (!process.env.DATABASE_URL && process.env.NODE_ENV !== 'development') {
    throw new Error('DATABASE_URL is required to load the shop.')
  }
  if (!process.env.DATABASE_URL) {
    shopProducts = [...shopProducts].sort((a, b) =>
      sort === 'price-low' ? a.priceNgn - b.priceNgn
        : sort === 'price-high' ? b.priceNgn - a.priceNgn
          : sort === 'name' ? a.name.localeCompare(b.name)
            : b.id - a.id,
    )
  }
  return (
    <main className="overflow-hidden bg-paper">
      <header className="relative flex min-h-107.5 flex-col justify-end bg-ink px-[4.2%] py-17.5 text-paper max-md:min-h-95 max-md:px-[5%] max-md:py-14.5">
        <p className="mb-5 text-[9px] tracking-[.12em] text-[#aaa79e]">
          VOL. 001 / LAUNCH COLLECTION
        </p>
        <h1 className="font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
          Shop the
          <br />
          good stuff.
        </h1>
        <span className="absolute bottom-17.5 right-[4.2%] text-[9px] tracking-[.12em] max-md:bottom-14.5 max-md:right-[5%]">
          04 designs / XS–XXL
        </span>
      </header>
      <section
        className="grid min-h-17.5 grid-cols-[1fr_2fr_1fr] items-center border-b border-ink px-[4.2%] text-[9px] uppercase tracking-[.08em] max-md:min-h-15 max-md:grid-cols-[1fr_auto] max-md:px-[5%]"
        aria-label="Collection information"
      >
        <span>All designs</span>
        <p className="text-center normal-case tracking-normal text-[#706d66] max-md:hidden">
          One oversized unisex fit. Final measurements pending approved sample.
        </p>
        <form action="/shop" method="get" className="text-right">
          <label htmlFor="shop-sort" className="sr-only">Sort products</label>
          <select id="shop-sort" name="sort" defaultValue={sort} className="border-0 bg-transparent text-right text-[9px] uppercase tracking-[.08em]">
            <option value="newest">Newest first</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
            <option value="name">Name</option>
          </select>
          <button type="submit" className="ml-2 border-b border-ink text-[9px] uppercase tracking-[.08em]">Apply</button>
        </form>
      </section>
      <section
        className="grid grid-cols-12 gap-5.5 px-[4.2%] pb-25 pt-17.5 max-md:grid-cols-2 max-md:gap-x-2 max-md:gap-y-6 max-md:px-[5%] max-md:pb-17.5 max-md:pt-12"
        aria-label="VOL. 001 products"
      >
        {shopProducts.map((product, index) => (
          <article
            className={`col-span-3 max-md:col-span-1 ${index % 2 === 1 ? "mt-11.5 max-md:mt-7" : ""}`}
            key={product.slug}
          >
            <Link
              href={`/products/${product.slug}`}
              className="group relative block aspect-3/4 overflow-hidden bg-[#dedbd3]"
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
              {"availability" in product && (
                <span className="absolute right-2.5 top-2.5 bg-ink px-2 py-1.75 text-[8px] uppercase tracking-widest text-paper">
                  {product.availability === "preorder_closed" ? "Preorder closed" : "Preorder open"}
                </span>
              )}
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
                <Price ngn={product.priceNgn} />
              </strong>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
