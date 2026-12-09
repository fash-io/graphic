import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import InteriorHeader from "@/components/interior-header";

export const metadata: Metadata = {
  title: "About | GRAPHIC.",
  description:
    "The story behind GRAPHIC. and our approach to original graphic T-shirts.",
};

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-paper">
      <InteriorHeader
        label="About navigation"
        links={[
          { label: "Shop", href: "/shop" },
          { label: "Archive", href: "/archive" },
          { label: "Creators", href: "/creators" },
        ]}
      />

      <section className="grid min-h-[650px] grid-cols-[52%_48%] max-md:grid-cols-1 max-md:grid-rows-[440px_360px]">
        <div className="flex flex-col justify-end bg-ink px-[9%] py-[70px] text-paper max-md:px-[7%] max-md:py-[50px]">
          <p className="mb-6 text-[9px] tracking-[.12em] text-[#aaa79e]">
            THIS IS GRAPHIC.
          </p>
          <h1 className="font-display text-[clamp(64px,7vw,104px)] font-normal leading-[.84] tracking-[-.07em] max-md:text-[clamp(54px,14vw,72px)]">
            The world is
            <br />
            the designer.
          </h1>
        </div>
        <div className="relative min-h-[650px] max-md:min-h-90">
          <Image
            src="/graphic-print-wall.png"
            alt="A wall of original graphic artwork"
            fill
            sizes="(max-width: 760px) 100vw, 48vw"
            priority
            className="object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-[25%_75%] border-b border-ink px-[4.2%] py-22.5 max-md:block max-md:px-[7%] max-md:py-15.5">
        <p className="text-[10px] font-bold uppercase tracking-[.16em]">
          THE STORY
        </p>
        <blockquote className="m-0 max-w-[900px] font-display text-[clamp(46px,5.8vw,82px)] leading-[.94] tracking-[-.055em] max-md:mt-6 max-md:text-[clamp(42px,12vw,58px)]">
          We are not here to tell the world what good design looks like. We
          think the world already has enough ideas.
        </blockquote>
        <p className="col-start-2 mt-8 max-w-[700px] text-[17px] leading-relaxed max-md:text-[15px]">
          We bring interesting ideas and original artwork together, then turn
          them into T-shirts worth wearing. Different artists. Different
          perspectives. Quality that stays consistent.
        </p>
      </section>

      <section
        className="grid grid-cols-4 max-md:grid-cols-2"
        aria-label="Brand beliefs"
      >
        {[
          ["01", "Originality", "Every print starts with a point of view."],
          [
            "02",
            "Creative freedom",
            "Artists keep their copyright and receive clear credit.",
          ],
          ["03", "Quality", "Fit, fabric, print, and consistency matter."],
          [
            "04",
            "Accessibility",
            "Good design should not require luxury pricing.",
          ],
        ].map(([number, title, copy]) => (
          <article
            className="min-h-70 border-b border-r border-ink px-[8%] py-10.5 max-md:min-h-55"
            key={number}
          >
            <span className="text-[9px] text-purple">{number}</span>
            <h2 className="mb-3.5 mt-15.5 font-display text-[28px] font-normal leading-none tracking-[-.04em] max-md:mt-10.5">
              {title}
            </h2>
            <p className="leading-relaxed text-[#706d66]">{copy}</p>
          </article>
        ))}
      </section>

      <section className="grid min-h-[420px] grid-cols-[58%_42%] items-center bg-purple px-[4.2%] py-[70px] text-paper max-md:grid-cols-1 max-md:gap-7 max-md:px-[7%] max-md:py-14.5">
        <div>
          <p className="mb-4.5 text-[9px] tracking-[.12em]">
            THE PRODUCT STANDARD
          </p>
          <h2 className="font-display text-[clamp(58px,7vw,96px)] font-normal leading-[.86] tracking-[-.07em] max-md:text-[clamp(52px,14vw,70px)]">
            Designed to
            <br />
            be worn out.
          </h2>
        </div>
        <p className="max-w-[480px] leading-[1.7]">
          Final fabric, GSM, garment measurements, print method, packaging, and
          care details will be confirmed from approved samples. We will not
          describe unverified specifications as facts.
        </p>
      </section>

      <section className="flex min-h-[480px] flex-col items-start justify-center bg-ink px-[7%] py-[70px] text-paper max-md:min-h-[390px]">
        <h2 className="mb-8.5 font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.07em] max-md:text-[clamp(56px,15vw,78px)]">
          Not another
          <br />
          plain tee.
        </h2>
        <Link
          href="/shop"
          className="inline-flex min-h-[52px] items-center justify-between gap-9 border border-current bg-paper px-5 text-[11px] font-bold uppercase tracking-[.08em] text-ink transition-transform hover:-translate-y-[3px]"
        >
          Shop VOL. 001 <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  );
}
