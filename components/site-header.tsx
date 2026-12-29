"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";

const NAV = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact", hideOnMobile: true },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b-[1.5px] border-ink bg-paper">
      <div className="mx-auto flex h-16 max-w-360 items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <span className="font-display tracking-[-0.03em] lg:text-4xl">
          GRAPHIC <span className="lg:text-3xl">#</span>
        </span>
        <span className="font-display space-x-2 text-sm lg:text-base">
          <span>VOL.001</span>
          <span className="font-sans">
            &ndash;&ndash;&ndash;&ndash;&ndash;&ndash;
          </span>
          <span>OPEN SUBMISSION</span>
        </span>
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
