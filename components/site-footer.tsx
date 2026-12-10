import Link from "next/link";

const footerGroups = [
  {
    title: "Shop",
    links: [
      { label: "VOL. 001", href: "/shop" },
      { label: "Archive", href: "/archive" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Creators", href: "/creators" },
      { label: "About", href: "/about" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "FAQs", href: "/support/faqs" },
      { label: "Contact", href: "/support/contact" },
      { label: "Shipping", href: "/support/shipping" },
      { label: "Returns", href: "/support/returns" },
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="bg-ink px-[4.2%] pb-5.5 pt-13 text-paper max-md:px-[5%] max-md:pb-4.5 max-md:pt-12">
      <div className="grid min-h-45 grid-cols-[1fr_1.2fr] items-end gap-10 max-md:grid-cols-1 max-md:gap-10">
        <Link
          href="/"
          className="font-display text-[clamp(54px,9vw,120px)] leading-[.8] tracking-[-.08em]"
          aria-label="GRAPHIC. home"
        >
          GRAPHIC.
        </Link>
        <nav
          className="grid grid-cols-3 gap-6 max-md:grid-cols-2 max-md:gap-x-5 max-md:gap-y-8"
          aria-label="Footer navigation"
        >
          {footerGroups.map((group) => (
            <div className="flex flex-col items-start gap-2" key={group.title}>
              <p className="mb-1 text-[9px] uppercase tracking-[.12em] text-[#aaa79e]">
                {group.title}
              </p>
              {group.links.map((link) => (
                <Link
                  href={link.href}
                  key={link.href}
                  className="text-xs hover:text-[#d6c4ef]"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </div>
      <div className="mt-14.5 grid grid-cols-3 border-t border-[#454545] pt-4 text-[9px] tracking-[.08em] max-md:grid-cols-[1fr_auto] max-md:gap-2.5">
        <span>© 2026 GRAPHIC.</span>
        <span className="text-center text-[#bfbcb2] max-md:hidden">
          NOT ANOTHER PLAIN TEE.
        </span>
        <span className="text-right font-bold text-purple">G#</span>
      </div>
    </footer>
  );
}
