"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import BagButton from "@/components/bag-button";

const navigation = [
  { href: "/shop", number: "01", label: "Shop" },
  { href: "/archive", number: "02", label: "Archive" },
  { href: "/creators", number: "03", label: "Creators" },
  { href: "/about", number: "04", label: "About" },
];

export default function SiteHeader() {
  const pathname = usePathname()
  const overlay = pathname === '/'
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!overlay) return;

    const updateHeader = () => setScrolled(window.scrollY > 24);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, [overlay]);

  useEffect(() => {
    if (!menuOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const headerStyle = overlay
    ? scrolled
      ? "fixed border-b border-[#3a3a3a] bg-ink shadow-[0_8px_24px_rgba(17,17,17,.12)]"
      : "absolute bg-transparent"
    : "relative bg-ink";

  return (
    <header
      className={`${headerStyle} z-20 grid h-20.5 w-full grid-cols-[1fr_auto_1fr] items-center px-[4.2%] text-paper transition-[background,box-shadow] duration-200 max-md:h-17 max-md:grid-cols-[1fr_auto] max-md:px-[5%]`}
    >
      <Link
        href="/"
        className="text-[25px] font-black leading-[.9] tracking-[-.07em] max-md:text-[22px]"
        aria-label="GRAPHIC. home"
      >
        GRAPHIC<span className="text-purple">.</span>
      </Link>
      <nav
        id="site-main-navigation"
        className={`hidden gap-8 md:flex ${menuOpen ? "max-md:fixed max-md:inset-0 max-md:z-50 max-md:flex max-md:flex-col max-md:gap-4.5 max-md:bg-ink max-md:px-[8%] max-md:pb-15 max-md:pt-27.5" : ""}`}
        aria-label="Main navigation"
      >
        <button
          className="absolute right-[5%] top-5 hidden place-items-center border-0 bg-transparent text-paper max-md:grid"
          type="button"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          <X />
        </button>
        {navigation.map(({ href, number, label: linkLabel }) => (
          <Link
            href={href}
            key={href}
            onClick={() => setMenuOpen(false)}
            className="flex items-start gap-1.75 text-[11px] uppercase tracking-[.06em] max-md:text-[50px] max-md:leading-[.9] max-md:tracking-[-.04em]"
          >
            <span className="text-[8px] text-[#cdb9ea] max-md:mt-1 max-md:text-[9px]">
              {number}
            </span>
            {linkLabel}
          </Link>
        ))}
      </nav>
      <div className="col-start-3 flex items-center justify-self-end gap-3 max-md:col-start-2">
        <BagButton />
        <button
          className="hidden place-items-center border-0 bg-transparent text-paper max-md:grid"
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-controls="site-main-navigation"
          aria-expanded={menuOpen}
        >
          <Menu />
        </button>
      </div>
    </header>
  );
}
