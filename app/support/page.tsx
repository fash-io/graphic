import type { Metadata } from "next";
import Link from "next/link";
import InteriorHeader from "@/components/interior-header";

export const metadata: Metadata = {
  title: "Support | GRAPHIC.",
  description:
    "Support, delivery, returns, and contact information for GRAPHIC.",
};

export default function SupportPage() {
  const links = [
    ["FAQs", "/support/faqs"],
    ["Contact", "/support/contact"],
    ["Shipping", "/support/shipping"],
    ["Returns", "/support/returns"],
  ];
  return (
    <main className="overflow-hidden bg-paper">
      <InteriorHeader label="Support navigation" />
      <section className="flex min-h-[390px] flex-col justify-end bg-ink px-[7%] py-[70px] text-paper max-md:py-14.5">
        <p className="text-[9px] tracking-[.12em] text-[#aaa79e]">
          CUSTOMER SUPPORT
        </p>
        <h1 className="mt-5 font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
          Need a hand?
        </h1>
      </section>
      <section className="grid grid-cols-2 max-md:grid-cols-1">
        {links.map(([title, href]) => (
          <Link
            href={href}
            key={href}
            className="flex min-h-55 justify-between border-b border-r border-ink px-[7%] py-9.5 font-display text-[32px] max-md:min-h-[140px]"
          >
            <span>{title}</span>
            <span>↗</span>
          </Link>
        ))}
      </section>
    </main>
  );
}
