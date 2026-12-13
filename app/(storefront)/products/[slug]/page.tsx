import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { products, productVariants } from "@/lib/db/schema";
import { getCatalogProduct, type CatalogProduct } from "@/lib/catalog";
import AddToBagForm from "@/components/add-to-bag-form";
import ProductImages from "@/components/product-images";
import { catalog } from "@/lib/catalog";
import { getStandardTeePriceNgn } from "@/lib/pricing";

type ProductPageProps = { params: Promise<{ slug: string }> };
type DatabaseProduct = typeof products.$inferSelect;
type ProductPageProduct = Omit<CatalogProduct, "creator" | "gallery"> & {
  creator: string | null;
  gallery: NonNullable<CatalogProduct["gallery"]>;
  variants?: Array<{ id: number; size: "XS" | "S" | "M" | "L" | "XL" | "XXL"; colour: string; preorderQuantity: number }>;
};

const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});
function toProductPageProduct(
  product: (CatalogProduct | DatabaseProduct) & {
    variants?: Array<{ id: number; size: "XS" | "S" | "M" | "L" | "XL" | "XXL"; colour: string; preorderQuantity: number }>;
  },
  catalogProduct?: CatalogProduct,
): ProductPageProduct {
  return {
    ...product,
    creator:
      catalogProduct?.creator ??
      ("creator" in product ? product.creator : null),
    gallery: catalogProduct?.gallery?.length
      ? catalogProduct.gallery
      : [
          {
            src: product.image,
            alt: product.imageAlt,
            label: "01 / Front",
          },
        ],
  };
}

async function getProduct(slug: string): Promise<ProductPageProduct | null> {
  const catalogProduct = getCatalogProduct(slug);
  if (!process.env.DATABASE_URL) {
    if (process.env.NODE_ENV !== "development") {
      throw new Error("DATABASE_URL is required to load product details.");
    }
    return catalogProduct ? toProductPageProduct(catalogProduct) : null;
  }

  try {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.slug, slug))
      .limit(1);
    if (!product) {
      return process.env.NODE_ENV === "development" && catalogProduct
        ? toProductPageProduct(catalogProduct)
        : null;
    }
    const variants = await db
      .select({
        id: productVariants.id,
        size: productVariants.size,
        colour: productVariants.colour,
        preorderQuantity: productVariants.preorderQuantity,
      })
      .from(productVariants)
      .where(and(eq(productVariants.productId, product.id), eq(productVariants.active, true)));
    const typedVariants = variants
      .filter((variant) => ["XS", "S", "M", "L", "XL", "XXL"].includes(variant.size))
      .map((variant) => ({ ...variant, size: variant.size as "XS" | "S" | "M" | "L" | "XL" | "XXL" }));
    return toProductPageProduct(
      { ...product, priceNgn: await getStandardTeePriceNgn(), variants: typedVariants },
      catalogProduct ?? undefined,
    );
  } catch (error) {
    console.error("Product detail query failed.", error);
    if (process.env.NODE_ENV !== "development") throw error;
    return catalogProduct ? toProductPageProduct(catalogProduct) : null;
  }
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Shirt not found | GRAPHIC." };
  return { title: `${product.name} | GRAPHIC.`, description: product.note };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const related = catalog
    .filter((item) => item.slug !== product.slug)
    .slice(0, 3);
  const sameCreator = product.creator
    ? related.filter((item) => item.creator === product.creator)
    : [];
  const relatedProducts = (sameCreator.length ? sameCreator : related).slice(
    0,
    3,
  );

  return (
    <main className="overflow-hidden bg-paper">

      <div className="grid min-h-[calc(100svh-82px)] grid-cols-[58%_42%] max-md:block">
        <ProductImages images={product.gallery} name={product.name} />

        <div className="sticky top-0 flex flex-col justify-center gap-9 px-[11%] py-16 max-md:gap-7 max-md:px-[5%] max-md:pb-13.5 max-md:pt-9.5">
          <div>
            <p className="mb-4.5 text-[9px] font-bold tracking-[.13em] text-purple">
              {product.category} / VOL. 001
            </p>
            <h1 className="font-display text-[clamp(52px,6vw,88px)] font-normal leading-[.88] tracking-[-.065em] max-md:text-[clamp(48px,14vw,68px)]">
              {product.name}
            </h1>
            <p className="mt-6 max-w-110 text-[17px] leading-relaxed max-md:text-[15px]">
              {product.note}
            </p>
          </div>

          <div className="flex items-baseline justify-between gap-5 border-y border-ink py-4.5 max-md:flex-wrap">
            <span className="font-display text-[28px]">
              {nairaFormatter.format(product.priceNgn)}
            </span>
            <small className="text-[11px] text-[#706d66]">
              Delivery calculated separately at checkout
            </small>
          </div>

          <AddToBagForm
            available={"availability" in product ? product.availability === "preorder_open" : true}
            product={{
              slug: product.slug,
              name: product.name,
              image: product.image,
              priceNgn: product.priceNgn,
              variants: product.variants,
            }}
          />
        </div>
      </div>

      <section
        className="grid min-h-110 grid-cols-[34%_66%] border-t border-ink bg-ink text-paper max-md:block"
        aria-labelledby="product-details-title"
      >
        <div className="border-r border-[#3a3a3a] px-[10%] py-16 max-md:min-h-55 max-md:border-b max-md:border-r-0 max-md:px-[7%] max-md:py-12">
          <p className="mb-5 text-[9px] font-bold tracking-[.13em] text-purple">
            THE PIECE
          </p>
          <h2
            id="product-details-title"
            className="font-display text-[clamp(48px,5.5vw,76px)] font-normal leading-[.88] tracking-[-.06em]"
          >
            Wear it
            <br />
            your way.
          </h2>
        </div>
        <div className="grid grid-cols-2 max-md:grid-cols-1">
          <article className="border-b border-r border-[#3a3a3a] px-[8%] py-10.5 max-md:min-h-42.5 max-md:px-[7%] max-md:py-8">
            <span className="text-[9px] tracking-widest text-[#aaa79e]">
              01 / Fit
            </span>
            <h3 className="mb-3 mt-6 text-lg">One oversized unisex fit</h3>
            <p className="max-w-90 text-xs leading-relaxed text-[#bdbab1]">
              XS–XXL. Final garment measurements will be added after sample
              approval.
            </p>
          </article>
          <article className="border-b border-r border-[#3a3a3a] px-[8%] py-10.5 max-md:min-h-42.5 max-md:px-[7%] max-md:py-8">
            <span className="text-[9px] tracking-widest text-[#aaa79e]">
              02 / Fabric
            </span>
            <h3 className="mb-3 mt-6 text-lg">Quality-led cotton</h3>
            <p className="max-w-90 text-xs leading-relaxed text-[#bdbab1]">
              Final fabric and GSM will be confirmed with the approved
              production sample.
            </p>
          </article>
          <article className="border-b border-r border-[#3a3a3a] px-[8%] py-10.5 max-md:min-h-42.5 max-md:px-[7%] max-md:py-8">
            <span className="text-[9px] tracking-widest text-[#aaa79e]">
              03 / Print
            </span>
            <h3 className="mb-3 mt-6 text-lg">Original artwork</h3>
            <p className="max-w-90 text-xs leading-relaxed text-[#bdbab1]">
              {product.creator
                ? `Artwork: ${product.creator}. `
                : "Creator credit will be added when confirmed. "}
              Print method and care details are confirmed before launch.
            </p>
          </article>
          <article className="border-b border-r border-[#3a3a3a] px-[8%] py-10.5 max-md:min-h-42.5 max-md:px-[7%] max-md:py-8">
            <span className="text-[9px] tracking-widest text-[#aaa79e]">
              04 / Care
            </span>
            <h3 className="mb-3 mt-6 text-lg">Keep the print loud</h3>
            <p className="max-w-90 text-xs leading-relaxed text-[#bdbab1]">
              Wash cold inside out and air dry where possible. Final care label
              applies.
            </p>
          </article>
        </div>
      </section>

      <section
        className="px-[4.2%] pb-25 pt-22.5 max-md:px-[5%] max-md:pb-18 max-md:pt-15.5"
        aria-labelledby="related-title"
      >
        <header className="mb-9.5 flex items-end justify-between max-md:block">
          <div>
            <p className="mb-5 text-[9px] font-bold tracking-[.13em] text-purple">
              FROM VOL. 001
            </p>
            <h2
              id="related-title"
              className="font-display text-[clamp(48px,5.5vw,76px)] font-normal leading-[.88] tracking-[-.06em] max-md:text-[clamp(48px,14vw,64px)]"
            >
              Keep looking.
            </h2>
          </div>
        </header>
        <div className="grid grid-cols-3 gap-4 max-md:grid-cols-2 max-md:gap-x-2 max-md:gap-y-5.5">
          {relatedProducts.map((item) => (
            <Link
              href={`/products/${item.slug}`}
              className="group"
              key={item.slug}
            >
              <div className="relative aspect-4/5 overflow-hidden bg-[#dedbd3]">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(max-width: 760px) 50vw, 30vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                />
              </div>
              <div className="mt-2.5 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 border-t border-ink pt-2.5">
                <p className="col-span-2 text-[8px] uppercase tracking-[.08em] text-[#706d66]">
                  {item.creator}
                </p>
                <h3 className="text-sm max-md:min-h-8.5 max-md:text-[13px]">
                  {item.name}
                </h3>
                <span className="text-xs">
                  {nairaFormatter.format(item.priceNgn)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section
        className="grid min-h-70 grid-cols-[34%_66%] border-t border-ink max-md:block"
        aria-labelledby="reviews-title"
      >
        <header className="border-r border-ink px-[10%] py-14.5 max-md:min-h-45 max-md:border-b max-md:border-r-0 max-md:px-[7%] max-md:py-10.5">
          <p className="mb-5 text-[9px] font-bold tracking-[.13em] text-purple">
            THE COMMUNITY WALL
          </p>
          <h2
            id="reviews-title"
            className="font-display text-[clamp(48px,5.5vw,76px)] font-normal leading-[.88] tracking-[-.06em] max-md:text-[clamp(48px,14vw,64px)]"
          >
            Worn by you.
          </h2>
        </header>
        <div className="flex flex-col justify-center px-[8%] py-14.5 max-md:min-h-55 max-md:px-[7%] max-md:py-10.5">
          <strong className="font-display text-[28px] font-normal">
            Worn by you.
          </strong>
          <p className="mt-3.5 max-w-140 text-[13px] leading-relaxed text-[#706d66]">
            No customer photos have been shared yet. This space is for real
            GRAPHIC. customers, and we will only feature photos with permission.
          </p>
          <Link
            href="/support/contact"
            className="mt-5 inline-flex min-h-11 items-center gap-6 border-b border-ink text-[10px] font-bold uppercase tracking-[.1em]"
          >
            Ask to be featured <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  );
}
