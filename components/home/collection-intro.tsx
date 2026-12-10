import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function CollectionIntro() {
  return (
    <section className="grid min-h-127.5 grid-cols-[24%_76%] border-b border-ink max-md:min-h-130 max-md:grid-cols-[54px_1fr]">
      <div className="flex flex-col justify-between border-r border-ink px-[4.2%] py-11.25 text-[9px] tracking-[.13em] max-md:items-center max-md:px-3 max-md:py-7 max-md:[writing-mode:vertical-rl]">
        <span>THE FIRST ONE</span>
        <span>VOL. 001</span>
      </div>
      <div className="max-w-230 px-[11%] py-18.5 pr-[8%] max-md:px-[7%] max-md:py-14.5">
        <p className="mb-5.5 text-[10px] font-bold uppercase tracking-[0.16em]">
          GRAPHIC. VOL. 001
        </p>
        <h2 className="mb-6 font-display text-[clamp(52px,6.6vw,92px)] font-normal leading-[.91] tracking-[-.065em] max-md:text-[clamp(46px,13vw,66px)]">
          Different ideas.
          <br />
          Different perspectives.
        </h2>
        <p className="mb-8.5 max-w-155 text-[clamp(17px,1.5vw,21px)] leading-[1.55] max-md:text-base">
          Four original graphics. One oversized fit. Made for the people who
          find good art everywhere except a plain T-shirt.
        </p>
        <Link
          href="/shop"
          className="inline-flex min-h-13 items-center justify-between gap-9 bg-ink px-5 text-[11px] font-bold uppercase tracking-[.08em] text-paper transition-transform hover:-translate-y-0.75"
        >
          Explore the collection <ArrowRight size={17} />
        </Link>
      </div>
    </section>
  );
}
