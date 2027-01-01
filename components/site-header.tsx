"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact", hideOnMobile: true },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="z-51 sticky top-0 border-b-[1.5px] border-ink bg-paper">
      <div className="mx-auto flex h-16 max-w-360 items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="font-display max-md:tracking-[-0.03em] lg:text-3xl text-xl"
        >
          GRAPHIC{" "}
          <span className="lg:text-2xl text-base text-blue scale-125 max-lg:inline-block max-lg:-ml-px -ml-1">
            #
          </span>
        </Link>
        <Link
          href="/submit"
          className="font-display flex items-center gap-2 text-sm lg:text-base"
        >
          <span>
            VOL.{"  "}
            <span className="font-sans font-black tabular-nums tracking-[0.04em]">
              001
            </span>
          </span>
          <span
            aria-hidden="true"
            className="hidden h-px w-8 bg-ink/40 sm:block"
          />
          <span aria-hidden="true" className="sm:hidden">
            ·
          </span>
          <span>OPEN SUBMISSION</span>
        </Link>
        {/* <nav aria-label="Main">
          <ul className="flex items-center gap-5 sm:gap-9">
            {NAV.map((item) => {
              const current =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li
                  key={item.href}
                  className={item.hideOnMobile ? "hidden sm:block" : undefined}
                >
                  <Link
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className="nav-link"
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav> */}
      </div>
    </header>
  );
}
