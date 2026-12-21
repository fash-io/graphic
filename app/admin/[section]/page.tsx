import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc, eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { adminNotifications, collections, contentSettings, creators, newsletterSubscribers, orders, preorders, products, productVariants, shippingZones, submissions } from '@/lib/db/schema'
import AdminManagement from '@/components/admin-management'
import { getStandardTeePriceNgn } from '@/lib/pricing'

const sections = [
  "products",
  "variants",
  "collections",
  "orders",
  "fulfilment",
  "creators",
  "submissions",
  "customers",
  "newsletter",
  "content",
  "shipping",
  "preorders",
  "notifications",
  "media",
] as const;

type Props = { params: Promise<{ section: string }> };

const copy: Record<
  string,
  { title: string; description: string; fields: string[] }
> = {
  products: {
    title: "Products",
    description:
      "Manage launch designs, prices, variants and image references.",
    fields: ["Design name", "Price", "Variant availability", "Product images"],
  },
  variants: {
    title: "Variants",
    description: "Configure size and colour variants, SKU values and preorder quantities.",
    fields: ["Product", "Size", "Colour", "SKU", "Available quantity", "Active status"],
  },
  collections: {
    title: "Collections",
    description: "Manage volumes, campaign lines and release status.",
    fields: ["Volume name", "Release year", "Campaign cover", "Active status"],
  },
  orders: {
    title: "Orders",
    description: "Review customer orders and payment status.",
    fields: ["Order reference", "Customer", "Payment status", "Total"],
  },
  fulfilment: {
    title: "Fulfilment",
    description: "Update production and dispatch stages with audit history.",
    fields: [
      "Order stage",
      "Courier reference",
      "Tracking notes",
      "Customer update",
    ],
  },
  creators: {
    title: "Creators",
    description: "Manage creator profiles and artwork credits.",
    fields: ["Creator name", "Handle", "Medium", "Related designs"],
  },
  submissions: {
    title: "Submissions",
    description: "Review private artwork submissions and update their review status.",
    fields: ["Creator", "Artwork", "Status", "Internal notes"],
  },
  newsletter: {
    title: "Newsletter",
    description: "Manage consented subscribers and export delivery lists.",
    fields: ["Email", "Consent state", "Source", "Signup date"],
  },
  content: {
    title: "Content",
    description: "Update structured homepage and editorial fields.",
    fields: [
      "Hero message",
      "Featured products",
      "Campaign image",
      "Announcement",
    ],
  },
  shipping: {
    title: "Shipping",
    description: "Configure delivery zones, fees and estimates.",
    fields: ["Zone name", "Fee", "Estimated delivery", "Active status"],
  },
  preorders: {
    title: "Preorders",
    description: "Set windows, thresholds and paid production quantities.",
    fields: [
      "Window",
      "Minimum threshold",
      "Paid quantity",
      "Production export",
    ],
  },
  notifications: {
    title: "Notifications",
    description: "Operational alerts for paid orders and preorder milestones.",
    fields: ["Event", "Recipient", "Status", "Sent time"],
  },
  customers: {
    title: "Customers",
    description: "Review guest customer purchase history.",
    fields: ["Email", "Order count", "Paid total", "Latest order"],
  },
  media: {
    title: "Media",
    description: "Upload campaign and product images to Neon Object Storage.",
    fields: ["Image file", "Object key", "Public app URL"],
  },
};

export default async function AdminSectionPage({ params }: Props) {
  const { section } = await params;
  if (!sections.includes(section as (typeof sections)[number])) notFound();
  const data = copy[section];
  let initial: unknown = {}
  let dataUnavailable = false

  if (process.env.DATABASE_URL) {
    try {
      if (section === 'products') initial = {
        products: await db.select().from(products).orderBy(asc(products.id)),
        standardPriceNgn: await getStandardTeePriceNgn(),
      }
      if (section === 'variants') initial = {
        products: await db.select({ id: products.id, name: products.name, slug: products.slug }).from(products).orderBy(asc(products.id)),
        variants: await db.select().from(productVariants).orderBy(asc(productVariants.productId), asc(productVariants.id)),
      }
      if (section === 'orders' || section === 'fulfilment') initial = { orders: await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100) }
      if (section === 'shipping') initial = { zones: await db.select().from(shippingZones).orderBy(asc(shippingZones.id)) }
      if (section === 'collections') initial = { collections: await db.select().from(collections).orderBy(desc(collections.id)) }
      if (section === 'creators') initial = { creators: await db.select().from(creators).orderBy(desc(creators.id)) }
      if (section === 'submissions') initial = { submissions: await db.select().from(submissions).orderBy(desc(submissions.createdAt)).limit(250) }
      if (section === 'content') initial = { settings: Object.fromEntries((await db.select().from(contentSettings)).map((row) => [row.key, row.value])) }
      if (section === 'notifications') initial = { notifications: await db.select().from(adminNotifications).orderBy(desc(adminNotifications.createdAt)).limit(100) }
      if (section === 'customers') {
        const customerOrders = await db.select().from(orders).orderBy(desc(orders.createdAt))
        const customers = new Map<string, Record<string, unknown>>()
        for (const order of customerOrders) {
          const email = order.email.toLowerCase()
          const existing = customers.get(email)
          const paid = order.paymentStatus === 'paid'
          customers.set(email, {
            email,
            name: existing?.name ?? order.name,
            phone: existing?.phone ?? order.phone,
            orderCount: Number(existing?.orderCount ?? 0) + 1,
            paidOrderCount: Number(existing?.paidOrderCount ?? 0) + (paid ? 1 : 0),
            totalPaidNgn: Number(existing?.totalPaidNgn ?? 0) + (paid ? order.totalNgn + order.deliveryFeeNgn : 0),
            latestOrderAt: existing?.latestOrderAt ?? order.createdAt,
          })
        }
        initial = { customers: [...customers.values()] }
      }
      if (section === 'newsletter') initial = { subscribers: await db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt)) }
      if (section === 'preorders') {
        const [preorder] = await db.select().from(preorders).where(eq(preorders.collectionSlug, 'vol-001')).limit(1)
        const paidOrders = await db.select().from(orders)
        const quantities: Record<string, number> = {}
        let paidOrderCount = 0
        for (const order of paidOrders) {
          if (order.paymentStatus !== 'paid') continue
          paidOrderCount++
          const items = Array.isArray(order.items) ? order.items as Array<{ slug?: string; quantity?: number }> : []
          for (const item of items) if (item.slug && Number.isInteger(item.quantity)) quantities[item.slug] = (quantities[item.slug] ?? 0) + Number(item.quantity)
        }
        initial = { preorder: preorder ?? null, quantities, paidOrderCount }
      }
    } catch (error) {
      console.error(`Admin ${section} data query failed:`, error)
      dataUnavailable = true
    }
  }

  const managementSections = ['products', 'variants', 'orders', 'fulfilment', 'newsletter', 'shipping', 'preorders', 'collections', 'creators', 'submissions', 'customers', 'content', 'notifications', 'media']
  return (
    <main className="grid min-h-screen grid-cols-[240px_1fr] bg-[#ebe8df] text-ink max-md:grid-cols-1">
      <aside className="bg-ink px-6 py-7.5 text-paper max-md:min-h-0 max-md:px-[5%] max-md:py-4.5">
        <Link
          href="/admin"
          className="mb-17.5 block font-bold tracking-[-.06em] max-md:mb-4.5"
        >
          GRAPHIC<span className="text-purple">.</span>
        </Link>
        <nav
          className="flex flex-col gap-1 overflow-x-auto pb-1 max-md:flex-row"
          aria-label="Admin navigation"
        >
          {sections.map((item) => (
            item === 'preorders' ? (
              <span
                key={item}
                aria-disabled="true"
                className="cursor-not-allowed border-l-2 border-transparent px-2.5 py-2.25 text-xs text-[#777] opacity-60 max-md:whitespace-nowrap"
              >
                {copy[item].title}
              </span>
            ) : (
              <Link
                className={`border-l-2 px-2.5 py-2.25 text-xs max-md:whitespace-nowrap ${item === section ? "border-purple bg-[#242424] text-paper" : "border-transparent text-[#bbb8af] hover:bg-[#242424] hover:text-paper"}`}
                href={`/admin/${item}`}
                key={item}
              >
                {copy[item].title}
              </Link>
            )
          ))}
        </nav>
      </aside>
      <section className="px-[4.5%] py-13.5 max-md:px-[5%] max-md:py-9.5">
        <header className="mb-9">
          <p className="text-[9px] tracking-[.12em] text-purple">
            OWNER / {data.title}
          </p>
          <h1 className="mt-3 font-display text-[clamp(52px,6vw,82px)] font-normal leading-[.88] tracking-[-.06em]">
            {data.title}
          </h1>
        </header>
        <div className="border border-[#bbb7aa] bg-paper p-6">
          <p className="max-w-162.5 text-[#706d66]">{data.description}</p>
          {dataUnavailable ? (
            <p role="alert" className="mt-6 border border-red-800 bg-red-50 p-4 text-sm text-red-900">
              This section&apos;s data is temporarily unavailable. Refresh to try again.
            </p>
          ) : managementSections.includes(section) ? (
            <div className="mt-6">
              <AdminManagement
                section={section as 'products' | 'variants' | 'orders' | 'fulfilment' | 'newsletter' | 'shipping' | 'preorders' | 'collections' | 'creators' | 'submissions' | 'customers' | 'content' | 'notifications' | 'media'}
                initial={initial}
              />
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-2.5 max-md:grid-cols-1">
              {data.fields.map((field) => (
                <article
                  className="flex min-h-25 flex-col justify-between border border-[#bbb7aa] p-3.5"
                  key={field}
                >
                  <span className="text-[11px]">{field}</span>
                  <span className="w-max border border-ink px-2.5 py-2 text-[9px]">
                    Database setup required
                  </span>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
