import Link from "next/link";

const PAGES = [
  { href: "/submit", label: "Submit artwork" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const PAPERWORK = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t-[1.5px] border-ink bg-paper">
      <div className="mx-auto max-w-[1440px] px-5 pt-12 sm:px-8 lg:px-12 lg:pt-16">
        <div className="grid gap-x-8 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="display max-w-[11ch] text-[clamp(2rem,3.4vw,2.75rem)] leading-[0.88]">
              Not another plain tee.
            </p>
            <p className="mt-5 max-w-[38ch] text-[0.9375rem] leading-relaxed text-muted">
              Original graphic T-shirts, designed by whoever sends something in. VOL. 001 is open for
              submissions.
            </p>
          </div>

          <nav aria-label="Pages" className="lg:col-span-3 lg:col-start-7">
            <p className="tag text-muted">Pages</p>
            <ul className="mt-2 flex flex-col">
              {PAGES.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Paperwork" className="lg:col-span-3">
            <p className="tag text-muted">Paperwork</p>
            <ul className="mt-2 flex flex-col">
              {PAPERWORK.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="footer-link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-ink/25 pt-4 pb-1 text-[0.75rem] leading-relaxed tracking-[0.06em] text-muted uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 GRAPHIC. Not another plain tee.</p>
          <p>VOL. 001 — open call — printed on screen</p>
        </div>

        <div className="footer-wordmark display select-none" aria-hidden="true">
          Graphic<span className="text-blue">.</span>
        </div>
      </div>
    </footer>
  );
}
