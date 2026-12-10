import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function WornByYou() {
  return (
    <section
      className="grid min-h-100 grid-cols-[38%_62%] border-y border-ink bg-[#e6e2d8] max-md:min-h-0 max-md:grid-cols-1"
      aria-labelledby="worn-by-you-title"
    >
      <div className="flex flex-col justify-between border-r border-ink px-[9%] py-12 max-md:border-b max-md:border-r-0 max-md:px-[7%] max-md:py-9">
        <p className="text-[9px] font-bold uppercase tracking-[.14em]">
          THE COMMUNITY WALL
        </p>
        <p className="mt-12 font-display text-[clamp(72px,11vw,150px)] leading-[.78] tracking-[-.1em] text-purple max-md:mt-10">
          G#
        </p>
      </div>
      <div className="flex flex-col items-start justify-center px-[10%] py-14 max-md:px-[7%] max-md:py-11">
        <p className="mb-5 text-[9px] font-bold uppercase tracking-[.14em] text-purple">
          NO CUSTOMER PHOTOS SHARED YET
        </p>
        <h2
          id="worn-by-you-title"
          className="font-display text-[clamp(52px,6.6vw,92px)] leading-[.86] tracking-[-.07em] max-md:text-[clamp(48px,13vw,68px)]"
        >
          Worn by you.
        </h2>
        <p className="mt-6 max-w-140 text-base leading-relaxed text-[#55524c]">
          This wall will feature GRAPHIC. customers wearing their tees—with
          permission, always. Be one of the first to put VOL. 001 out into the
          world.
        </p>
        <Link
          href="/support/contact"
          className="mt-8 inline-flex min-h-12 items-center gap-8 border-b border-ink text-[10px] font-bold uppercase tracking-[.1em]"
        >
          Ask to be featured <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
