import Link from "next/link";
import BagButton from "@/components/bag-button";

type InteriorHeaderProps = {
  label: string;
  links?: Array<{ label: string; href: string }>;
};

export default function InteriorHeader({
  label,
  links = [],
}: InteriorHeaderProps) {
  return (
    <nav
      className="grid h-20.5 grid-cols-[1fr_auto_1fr] items-center bg-ink px-[4.2%] text-paper max-md:h-17 max-md:grid-cols-[1fr_auto] max-md:px-[5%]"
      aria-label={label}
    >
      <Link
        href="/"
        className="text-[25px] font-bold leading-[.9] tracking-[-.07em] max-md:text-5.5"
        aria-label="GRAPHIC. home"
      >
        GRAPHIC<span className="text-purple">.</span>
      </Link>
      {links.length > 0 && (
        <div className="flex gap-7 text-[10px] uppercase tracking-[.08em] max-md:hidden">
          {links.map((link) => (
            <Link href={link.href} key={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
      )}
      <div className="justify-self-end">
        <BagButton />
      </div>
    </nav>
  );
}
