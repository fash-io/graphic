import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About | GRAPHIC.",
  description: "Learn about GRAPHIC.'s open creative submission platform.",
};

export default function AboutPage() {
  return (
    <main className="bg-paper">
      <section className="grid min-h-140 grid-cols-[52%_48%] max-md:grid-cols-1">
        <div className="flex flex-col justify-end bg-ink px-[9%] py-16 text-paper max-md:px-[7%] max-md:py-12">
          <p className="mb-6 text-[10px] uppercase tracking-[.16em] text-[#aaa79e]">THIS IS GRAPHIC.</p>
          <h1 className="font-display text-[clamp(64px,7vw,104px)] leading-[.84] tracking-[-.07em]">
            THE WORLD<br />IS THE<br />DESIGNER.
          </h1>
        </div>
        <div className="flex flex-col justify-center bg-purple px-[9%] py-16 text-paper max-md:px-[7%] max-md:py-12">
          <p className="text-[10px] uppercase tracking-[.16em]">OPEN BY DESIGN</p>
          <p className="mt-6 text-[clamp(22px,2.3vw,32px)] leading-[1.35]">
            GRAPHIC. is a creative platform for people with something worth
            putting on a T-shirt.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-[25%_75%] border-b border-ink px-[4.2%] py-20 max-md:block max-md:px-[7%] max-md:py-14">
        <p className="text-[10px] font-bold uppercase tracking-[.16em]">WHY WE EXIST</p>
        <div className="max-w-220 max-md:mt-7">
          <h2 className="font-display text-[clamp(46px,5.8vw,82px)] leading-[.94] tracking-[-.055em]">
            GOOD IDEAS DO NOT NEED AN INVITATION.
          </h2>
          <p className="mt-8 text-[17px] leading-relaxed">
            The world has enough ideas. We want to find the ones that belong on
            a T-shirt. Anyone can submit artwork for consideration. Selection
            is based on the work and the needs of each collection—not follower
            count or an invitation.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-3 border-b border-ink max-md:grid-cols-1">
        {[
          ["01", "YOU KEEP OWNERSHIP", "The creator retains ownership of their original artwork."],
          ["02", "SUBMISSION IS FOR REVIEW", "Submitting gives GRAPHIC. permission to view and review the work for VOL. 001."],
          ["03", "SELECTION STARTS A CONVERSATION", "If selected, edits, credit, compensation and commercial licensing are discussed separately."],
        ].map(([number, title, copy]) => (
          <article key={number} className="min-h-85 border-r border-ink px-[9%] py-12 last:border-r-0 max-md:min-h-0 max-md:border-b max-md:border-r-0 max-md:last:border-b-0">
            <span className="text-[10px] text-purple">{number}</span>
            <h2 className="mt-16 font-display text-[30px] leading-none tracking-[-.04em] max-md:mt-10">{title}</h2>
            <p className="mt-5 leading-relaxed text-[#706d66]">{copy}</p>
          </article>
        ))}
      </section>

      <section className="flex min-h-120 flex-col items-start justify-center bg-purple px-[7%] py-16 text-paper max-md:min-h-100">
        <h2 className="mb-8 font-display text-[clamp(64px,8vw,112px)] leading-[.84] tracking-[-.07em]">
          PUT YOUR<br />WORK OUT THERE.
        </h2>
        <Link href="/submit" className="inline-flex min-h-13 items-center justify-between gap-9 bg-paper px-5 text-[11px] font-bold uppercase tracking-[.08em] text-ink transition-transform hover:-translate-y-0.75">
          Submit your design <ArrowRight size={17} />
        </Link>
      </section>
    </main>
  );
}
