import Link from "next/link";
import { notFound } from "next/navigation";

const sections = [
  "products",
  "collections",
  "orders",
  "fulfilment",
  "creators",
  "newsletter",
  "content",
  "shipping",
  "preorders",
  "notifications",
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
};

export default async function AdminSectionPage({ params }: Props) {
  const { section } = await params;
  if (!sections.includes(section as (typeof sections)[number])) notFound();
  const data = copy[section];
  return (
    <main className="grid min-h-screen grid-cols-[240px_1fr] bg-[#ebe8df] text-ink max-md:grid-cols-1">
      <aside className="bg-ink px-6 py-[30px] text-paper max-md:min-h-0 max-md:px-[5%] max-md:py-4.5">
        <Link
          href="/admin"
          className="mb-[70px] block font-bold tracking-[-.06em] max-md:mb-4.5"
        >
          GRAPHIC<span className="text-purple">.</span>
        </Link>
        <nav
          className="flex flex-col gap-1 overflow-x-auto pb-1 max-md:flex-row"
          aria-label="Admin navigation"
        >
          {sections.map((item) => (
            <Link
              className={`border-l-2 px-2.5 py-[9px] text-xs max-md:whitespace-nowrap ${item === section ? "border-purple bg-[#242424] text-paper" : "border-transparent text-[#bbb8af] hover:bg-[#242424] hover:text-paper"}`}
              href={`/admin/${item}`}
              key={item}
            >
              {copy[item].title}
            </Link>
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
          <p className="max-w-[650px] text-[#706d66]">{data.description}</p>
          <div className="mt-6 grid grid-cols-2 gap-2.5 max-md:grid-cols-1">
            {data.fields.map((field) => (
              <article
                className="flex min-h-25 flex-col justify-between border border-[#bbb7aa] p-3.5"
                key={field}
              >
                <span className="text-[11px]">{field}</span>
                <button
                  type="button"
                  className="w-max border-0 bg-ink px-2.5 py-2 text-[9px] text-paper"
                >
                  Configure
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
