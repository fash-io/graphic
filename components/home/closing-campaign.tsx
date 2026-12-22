import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function ClosingCampaign() {
  return (
    <section className="grid min-h-162.5 grid-cols-[52%_48%] bg-purple text-paper max-md:min-h-155 max-md:grid-cols-1 max-md:grid-rows-[58%_42%]">
      <div className="flex flex-col items-start justify-center px-[9%] py-17.5 max-md:row-start-1 max-md:px-[7%] max-md:py-12">
        <p className="mb-7.5 text-[9px] tracking-[.16em]">ONE MORE THING</p>
        <h2 className="mb-9.5 font-display text-[clamp(58px,7vw,100px)] font-normal leading-[.88] tracking-[-.07em] max-md:text-[clamp(48px,14vw,68px)]">
          You have enough
          <br />
          <span className="text-[#d6c4ef]">plain T-shirts.</span>
        </h2>
        <Link
          href="/shop"
          className="inline-flex min-h-13 items-center justify-between gap-9 bg-paper px-5 text-[11px] font-bold uppercase tracking-[.08em] text-ink transition-transform hover:-translate-y-0.75"
        >
          Fix that <ArrowRight size={17} />
        </Link>
      </div>
      <div className="relative min-h-162.5 max-md:row-start-2 max-md:min-h-65">
        <Image
          src="/graphic-print-wall.webp"
          alt="A wall of graphic artwork"
          fill
          sizes="(max-width: 760px) 100vw, 50vw"
          className="object-cover"
        />
      </div>
    </section>
  );
}
