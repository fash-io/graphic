import Link from "next/link";

const sections = [
  [
    "Products",
    "Manage designs, prices, variants and images",
    "/admin/products",
  ],
  [
    "Collections",
    "Volumes, campaign content and release status",
    "/admin/collections",
  ],
  ["Orders", "Customer details and payment states", "/admin/orders"],
  ["Fulfilment", "Production and dispatch updates", "/admin/fulfilment"],
  ["Creators", "Profiles, credits and related artwork", "/admin/creators"],
  ["Newsletter", "Subscriber list and export", "/admin/newsletter"],
  ["Content", "Homepage and editorial content", "/admin/content"],
  ["Shipping", "Zones, fees and delivery estimates", "/admin/shipping"],
  [
    "Preorders",
    "Windows, thresholds and production exports",
    "/admin/preorders",
  ],
  ["Notifications", "Operational alerts and events", "/admin/notifications"],
];

export default function AdminPage() {
  return (
    <main className="grid min-h-screen grid-cols-[240px_1fr] bg-[#ebe8df] text-ink max-md:grid-cols-1">
      <aside className="bg-ink px-6 py-[30px] text-paper max-md:min-h-0 max-md:px-[5%] max-md:py-4.5">
        <Link
          href="/"
          className="mb-[70px] block font-bold tracking-[-.06em] max-md:mb-4.5"
        >
          GRAPHIC<span className="text-purple">.</span>
        </Link>
        <nav
          className="flex flex-col gap-1 overflow-x-auto pb-1 max-md:flex-row"
          aria-label="Admin navigation"
        >
          {sections.map(([title, , href]) => (
            <Link
              className="border-l-2 border-transparent px-2.5 py-[9px] text-xs text-[#bbb8af] hover:bg-[#242424] hover:text-paper max-md:whitespace-nowrap"
              href={href as string}
              key={title}
            >
              {title}
            </Link>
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
        <div className="grid grid-cols-4 gap-3 max-md:grid-cols-2">
          <article className="min-h-[150px] border border-[#bbb7aa] bg-paper p-4.5">
            <span className="text-[9px] uppercase tracking-[.08em]">
              Paid orders
            </span>
            <strong className="mb-2 mt-7 block font-display text-9.5 font-normal">
              —
            </strong>
            <p className="text-[10px] text-[#706d66]">
              Connected after checkout
            </p>
          </article>
          <article className="min-h-[150px] border border-[#bbb7aa] bg-paper p-4.5">
            <span className="text-[9px] uppercase tracking-[.08em]">
              Pending payment
            </span>
            <strong className="mb-2 mt-7 block font-display text-9.5 font-normal">
              —
            </strong>
            <p className="text-[10px] text-[#706d66]">Needs payment provider</p>
          </article>
          <article className="min-h-[150px] border border-[#bbb7aa] bg-paper p-4.5">
            <span className="text-[9px] uppercase tracking-[.08em]">
              Newsletter
            </span>
            <strong className="mb-2 mt-7 block font-display text-9.5 font-normal">
              —
            </strong>
            <p className="text-[10px] text-[#706d66]">Subscriber service</p>
          </article>
          <article className="min-h-[150px] border border-[#bbb7aa] bg-paper p-4.5">
            <span className="text-[9px] uppercase tracking-[.08em]">
              Preorder
            </span>
            <strong className="mb-2 mt-7 block font-display text-9.5 font-normal">
              —
            </strong>
            <p className="text-[10px] text-[#706d66]">Window not configured</p>
          </article>
        </div>
        <div className="mt-[30px] grid grid-cols-2 gap-3 max-md:grid-cols-1">
          {sections.map(([title, copy, href]) => (
            <Link
              className="min-h-[150px] border border-[#bbb7aa] bg-paper p-5"
              href={href as string}
              key={title}
            >
              <span className="font-display text-5.5">{title}</span>
              <p className="my-3 min-h-9.5 text-[11px] leading-snug text-[#706d66]">
                {copy}
              </p>
              <b className="text-[9px] uppercase tracking-[.08em]">Open →</b>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
