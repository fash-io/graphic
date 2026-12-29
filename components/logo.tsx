import Link from "next/link";
import { cn } from "@/lib/utils";

export function GHash({
  className,
  hashClassName = "",
  hashSrc = "/icon-light.svg",
}: {
  className?: string;
  hashClassName?: string;
  hashSrc?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "display font-dmSans logo inline-flex items-baseline leading- tracking-[-0.06em] whitespace-nowrap select-none",
        className,
      )}
      style={{ fontFamily: "var(--font-dmSans)", fontWeight: 900 }}
    >
      G{/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={hashSrc}
        alt=""
        aria-hidden="true"
        width={20}
        height={20}
        loading="eager"
        decoding="async"
        className={cn("size-[0.63em] shrink-0 self-center", hashClassName)}
      />
    </span>
  );
}

export function Logo({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="GRAPHIC. — home"
      className={cn(
        "inline-flex font-black items-baseline no-underline",
        className,
      )}
      style={{ color: inverted ? "var(--paper)" : "var(--ink)" }}
    >
      <GHash
        className="text-[2.5rem] sm:text-[3.1rem]"
        hashClassName={inverted ? "logo-hash-inverted" : ""}
        hashSrc={inverted ? "/icon-dark.svg" : "/icon-light.svg"}
      />
    </Link>
  );
}
