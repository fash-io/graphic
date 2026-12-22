import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  newsletterSubscribers,
  orders,
  preorders,
  submissions,
} from "@/lib/db/schema";
import { isPreorderWindowOpen } from "@/lib/preorder-window.mjs";

const sections: Array<[string, string, string, boolean?]> = [
  [
    "Products",
    "Manage designs, prices, variants and images",
    "/admin/products",
  ],
  [
    "Variants",
    "Configure sizes, colours, SKUs and quantities",
    "/admin/variants",
  ],
  [
    "Collections",
    "Volumes, campaign content and release status",
    "/admin/collections",
  ],
  ["Orders", "Customer details and payment states", "/admin/orders"],
  ["Fulfilment", "Production and dispatch updates", "/admin/fulfilment"],
  ["Creators", "Profiles, credits and related artwork", "/admin/creators"],
  ["Submissions", "Review private artwork submissions", "/admin/submissions"],
  ["Newsletter", "Subscriber list and export", "/admin/newsletter"],
  ["Media", "Upload campaign and product images", "/admin/media"],
  ["Customers", "Purchase history and guest records", "/admin/customers"],
  ["Content", "Homepage and editorial content", "/admin/content"],
  ["Shipping", "Zones, fees and delivery estimates", "/admin/shipping"],
  [
    "Preorders",
    "Windows, thresholds and production exports",
    "/admin/preorders",
    true,
  ],
  ["Notifications", "Operational alerts and events", "/admin/notifications"],
];

export default async function AdminPage() {
  let paidOrders = 0;
  let pendingPayments = 0;
  let subscribers = 0;
  let submissionCount = 0;
  let preorderStatus = "not configured";
  let metricsAvailable = true;
  if (process.env.DATABASE_URL) {
    try {
      const allOrders = await db.select().from(orders);
      paidOrders = allOrders.filter(
        (order) => order.paymentStatus === "paid",
      ).length;
      pendingPayments = allOrders.filter(
        (order) => order.paymentStatus === "pending",
      ).length;
      const subscriberRows = await db.select().from(newsletterSubscribers);
      subscribers = subscriberRows.filter(
        (subscriber) => subscriber.consented,
      ).length;
      const submissionRows = await db.select().from(submissions);
      submissionCount = submissionRows.length;
      const [preorder] = await db
        .select()
        .from(preorders)
        .where(eq(preorders.collectionSlug, "vol-001"))
        .limit(1);
      if (preorder) {
        preorderStatus = isPreorderWindowOpen(preorder) ? "open" : "closed";
      }
    } catch (error) {
      console.error("Admin overview data query failed:", error);
      metricsAvailable = false;
    }
  }
  return (
    <main className="grid min-h-screen grid-cols-[240px_1fr] bg-[#ebe8df] text-ink max-md:grid-cols-1">
      <aside className="bg-ink px-6 py-7.5 text-paper max-md:min-h-0 max-md:px-[5%] max-md:py-4.5">
        <Link
          href="/"
          className="mb-17.5 block font-bold tracking-[-.06em] max-md:mb-4.5"
        >
          GRAPHIC<span className="text-purple">.</span>
        </Link>
        <nav
          className="flex flex-col gap-1 overflow-x-auto pb-1 max-md:flex-row"
          aria-label="Admin navigation"
        >
          {sections.map(([title, , href, disabled]) => (
            disabled ? (
              <span
                key={title}
                aria-disabled="true"
                className="cursor-not-allowed border-l-2 border-transparent px-2.5 py-2.25 text-xs text-[#777] opacity-60 max-md:whitespace-nowrap"
              >
                {title}
              </span>
            ) : (
              <Link
                className="border-l-2 border-transparent px-2.5 py-2.25 text-xs text-[#bbb8af] hover:bg-[#242424] hover:text-paper max-md:whitespace-nowrap"
                href={href as string}
                key={title}
              >
                {title}
              </Link>
            )
          ))}
        </nav>
      </aside>
      <section className="px-[4.5%] py-13.5 max-md:px-[5%] max-md:py-9.5">
        <header className="mb-9">
          <p className="text-[9px] tracking-[.12em] text-purple">
            OWNER / OVERVIEW
          </p>
          <h1 className="mt-3 font-display text-[clamp(52px,6vw,82px)] font-normal leading-[.88] tracking-[-.06em]">
            Good morning.
          </h1>
        </header>
        {!metricsAvailable && (
          <p
            role="alert"
            className="mb-5 border border-red-800 bg-red-50 p-4 text-sm text-red-900"
          >
            Dashboard data is temporarily unavailable. Refresh to try again.
          </p>
        )}
        <div className="grid grid-cols-5 gap-3 max-xl:grid-cols-3 max-md:grid-cols-2">
          <article className="min-h-37.5 border border-[#bbb7aa] bg-paper p-4.5">
            <span className="text-[9px] uppercase tracking-[.08em]">
              Paid orders
            </span>
            <strong className="mb-2 mt-7 block font-display text-[38px] font-normal">
              {metricsAvailable ? paidOrders : "—"}
            </strong>
            <p className="text-[10px] text-[#706d66]">Successfully paid</p>
          </article>
          <article className="min-h-37.5 border border-[#bbb7aa] bg-paper p-4.5">
            <span className="text-[9px] uppercase tracking-[.08em]">
              Pending payment
            </span>
            <strong className="mb-2 mt-7 block font-display text-[38px] font-normal">
              {metricsAvailable ? pendingPayments : "—"}
            </strong>
            <p className="text-[10px] text-[#706d66]">Awaiting payment</p>
          </article>
          <article className="min-h-37.5 border border-[#bbb7aa] bg-paper p-4.5">
            <span className="text-[9px] uppercase tracking-[.08em]">
              Newsletter
            </span>
            <strong className="mb-2 mt-7 block font-display text-[38px] font-normal">
              {metricsAvailable ? subscribers : "—"}
            </strong>
            <p className="text-[10px] text-[#706d66]">Consented subscribers</p>
          </article>
          <article className="min-h-37.5 border border-[#bbb7aa] bg-paper p-4.5">
            <span className="text-[9px] uppercase tracking-[.08em]">
              Submissions
            </span>
            <strong className="mb-2 mt-7 block font-display text-[38px] font-normal">
              {metricsAvailable ? submissionCount : "—"}
            </strong>
            <p className="text-[10px] text-[#706d66]">Artwork received</p>
          </article>
          <article className="min-h-37.5 border border-[#bbb7aa] bg-paper p-4.5">
            <span className="text-[9px] uppercase tracking-[.08em]">
              Preorder
            </span>
            <strong className="mb-2 mt-7 block font-display text-[38px] font-normal">
              {metricsAvailable ? preorderStatus : "—"}
            </strong>
            <p className="text-[10px] text-[#706d66]">Window not configured</p>
          </article>
        </div>
        <div className="mt-7.5 grid grid-cols-2 gap-3 max-md:grid-cols-1">
          {sections.map(([title, copy, href, disabled]) => (
            disabled ? (
              <div
                key={title}
                aria-disabled="true"
                className="min-h-37.5 cursor-not-allowed border border-[#bbb7aa] bg-[#ddd9cf] p-5 opacity-60"
              >
                <span className="font-display text-[22px]">{title}</span>
                <p className="my-3 min-h-9.5 text-[11px] leading-snug text-[#706d66]">
                  {copy}
                </p>
                <b className="text-[9px] uppercase tracking-[.08em]">Unavailable</b>
              </div>
            ) : (
              <Link
                className="min-h-37.5 border border-[#bbb7aa] bg-paper p-5"
                href={href as string}
                key={title}
              >
                <span className="font-display text-[22px]">{title}</span>
                <p className="my-3 min-h-9.5 text-[11px] leading-snug text-[#706d66]">
                  {copy}
                </p>
                <b className="text-[9px] uppercase tracking-[.08em]">Open →</b>
              </Link>
            )
          ))}
        </div>
      </section>
    </main>
  );
}
