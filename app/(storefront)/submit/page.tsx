import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import SubmissionForm from "@/components/submission-form";

export const metadata: Metadata = {
  title: "Submit your artwork | GRAPHIC.",
  description:
    "Submit original artwork for consideration in GRAPHIC. VOL. 001.",
};

export default function SubmitPage() {
  return (
    <main className="overflow-hidden bg-paper">
      <section className="grid min-h-145 grid-cols-[58%_42%] border-b border-ink max-md:min-h-0 max-md:grid-cols-1">
        <div className="flex flex-col justify-between bg-ink px-[8%] py-14 text-paper max-md:px-[7%] max-md:py-9">
          <div className="flex items-start justify-between gap-6">
            <p className="text-[10px] font-bold uppercase tracking-[.16em] text-[#d6c4ef]">
              OPEN SUBMISSIONS / VOL. 001
            </p>
            <span className="text-[10px] uppercase tracking-[.16em] text-[#aaa79e]">
              ANYONE / ANY STYLE
            </span>
          </div>

          <div className="py-14 max-md:py-8">
            <p className="mb-5 text-[11px] font-bold uppercase tracking-[.16em] text-purple">
              GOT SOMETHING WE SHOULD PUT ON A TEE?
            </p>
            <h1 className="font-display text-[clamp(72px,8.5vw,126px)] leading-[.78] tracking-[-.09em] max-md:text-[clamp(54px,15vw,72px)]">
              PUT YOUR
              <br />
              <span className="text-purple">ART</span> OUT
              <br />
              THERE.
            </h1>
            <div className="mt-6 hidden grid-cols-3 gap-3 border-t border-paper/35 pt-4 text-[9px] uppercase leading-relaxed tracking-[.12em] text-[#d8d5cc] max-md:grid">
              <span>
                One
                <br />
                design
              </span>
              <span>
                Selection not
                <br />
                guaranteed
              </span>
              <span>
                You keep
                <br />
                ownership
              </span>
            </div>
          </div>

          <a
            href="#submission-form"
            className="inline-flex w-fit items-center gap-3 border-b border-paper pb-2 text-[10px] font-bold uppercase tracking-[.14em]"
          >
            Start your submission <ArrowDown size={16} />
          </a>
        </div>

        <div className="relative min-h-145 max-md:hidden">
          <Image
            src="/graphic-print-wall.webp"
            alt="A wall of original graphic artwork"
            fill
            sizes="(max-width: 767px) 100vw, 42vw"
            className="object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(128,68,200,.08),rgba(17,17,17,.62))]" />
          <p className="absolute bottom-8 left-[8%] right-[8%] font-display text-[clamp(30px,3.4vw,52px)] leading-[.9] tracking-[-.05em] text-paper">
            YOUR DESIGN.
            <br />
            YOUR COLOURS.
            <br />
            YOUR RULES.
          </p>
        </div>
      </section>

      <section
        id="submission-form"
        className="grid grid-cols-[31%_69%] border-b border-ink max-lg:grid-cols-1"
      >
        <aside className="border-r border-ink bg-purple px-[10%] py-16 text-paper max-lg:hidden">
          <div className="lg:sticky lg:top-10">
            <p className="text-[10px] font-bold uppercase tracking-[.16em]">
              ONE DESIGN / ONE FORM
            </p>
            <h2 className="mt-6 font-display text-[clamp(46px,5vw,74px)] leading-[.88] tracking-[-.06em]">
              WE WANT
              <br />
              TO SEE IT.
            </h2>
            <p className="mt-7 max-w-110 text-base leading-relaxed">
              Submit one original artwork for consideration in GRAPHIC. VOL.
              001. Any style, colour, technique or creative direction is
              welcome.
            </p>

            <ol className="mt-10 grid gap-4 border-t border-paper/50 pt-6 text-[11px] uppercase tracking-[.12em]">
              <li className="flex gap-4">
                <span>01</span>
                <span>Tell us who you are</span>
              </li>
              <li className="flex gap-4">
                <span>02</span>
                <span>Add your artwork</span>
              </li>
              <li className="flex gap-4">
                <span>03</span>
                <span>Confirm the terms</span>
              </li>
            </ol>

            <p className="mt-10 text-sm leading-relaxed text-[#e5d9f5]">
              You can submit multiple designs by completing the form again.
            </p>
          </div>
        </aside>

        <div className="px-[8%] py-16 max-lg:px-[7%] max-lg:py-10">
          <div className="mx-auto max-w-205">
            <SubmissionForm />
          </div>
        </div>
      </section>
    </main>
  );
}
