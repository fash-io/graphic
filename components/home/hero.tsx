import Link from "next/link";
import { ArrowRight } from "@/components/icons";

export function HomeCover() {
  return (
    <figure className="block md:hidden cover cover-home">
      <img
        src="/images/tee-rack.webp"
        alt="A line of white T-shirts pegged along a wire, each screen-printed with a different oversized hand-drawn letter, seen in blue duotone."
        width={1100}
        height={825}
        fetchPriority="high"
        decoding="sync"
        className="cover-media"
      />
    </figure>
  );
}

export function HomeTitle() {
  return (
    <section
      id="home-hero"
      className="mx-auto flex max-w-360 flex-col px-5 pt-8 pb-8 sm:px-8 sm:pb-10 lg:px-12 lg:pt-12 lg:pb-12"
    >
      <h1 className="display text-[clamp(3.6rem,18.6vw,17.875rem)] leading-[0.84] tracking-[-0.022em]">
        <span className="block rise text-[clamp(3.6rem,18.6vw,17.875rem)]">
          Put your art
        </span>
        <div className="rise rise-1 flex items-baseline justify-between md:-gap-3 flex-nowrap">
          <span>out</span>
          <img
            src="/images/tee-rack.webp"
            alt="A line of white T-shirts pegged along a wire, each screen-printed with a different oversized hand-drawn letter, seen in blue duotone."
            width={400}
            height={400}
            fetchPriority="high"
            decoding="sync"
            className="bg-paper hidden md:block h-[0.72em] flex-2 min-w-0 object-cover select-none pointer-events-none"
          />
          <span>there.</span>
        </div>
      </h1>

      <div className="mt-8 grid gap-x-10 gap-y-7 lg:mt-12 lg:grid-cols-12 lg:items-start">
        <p className="max-w-[46ch] text-[1.125rem] leading-[1.62] sm:text-[1.1875rem] lg:col-span-6">
          GRAPHIC. is an open call for original artwork. Send one design; if
          it&apos;s picked for VOL. 001, it gets printed on a cotton tee and
          credited to you. Any style, any colour, anyone.
        </p>
        <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:col-start-8">
          <Link
            id="home-send-artwork"
            href="/submit"
            className="btn w-full sm:w-auto"
          >
            Send your artwork
            <ArrowRight className="btn-arrow h-[1.2rem] w-[1.2rem]" />
          </Link>
          <div className="max-w-[46ch] text-[0.9375rem] leading-relaxed text-muted">
            <p>You keep ownership of your artwork.</p>
            <Link
              href="/about"
              className="mt-2 inline-flex border-b border-ink/35 pb-0.5 text-ink transition-colors hover:border-blue hover:text-blue"
            >
              How reviewing works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
