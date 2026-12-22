import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function GraphicStorefront() {
  return (
    <main className="overflow-hidden bg-paper">
      <section className="relative isolate grid min-h-[calc(100svh-82px)] overflow-hidden bg-ink text-paper max-md:min-h-[calc(100svh-68px)]">
        <Image
          src="/graphic-print-wall.webp"
          alt="A wall of original graphic artwork"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(17,17,17,.96)_0%,rgba(17,17,17,.76)_48%,rgba(17,17,17,.16)_100%),linear-gradient(0deg,rgba(17,17,17,.86)_0%,transparent_48%)] max-md:bg-[linear-gradient(180deg,rgba(17,17,17,.28)_0%,rgba(17,17,17,.5)_35%,rgba(17,17,17,.96)_92%)]" />

        <div className="relative z-2 flex min-h-full flex-col justify-between px-[7%] pb-10 pt-32 max-md:px-[6%] max-md:pb-7 max-md:pt-28">
          <div className="hidden max-md:flex items-start justify-between gap-4">
            <p className="text-[10px] font-bold uppercase tracking-[.16em]">
              OPEN SUBMISSIONS
              <br />
              VOL. 001
            </p>
            <p className="border border-paper/55 px-3 py-2 text-[9px] uppercase tracking-[.14em] max-md:text-[8px]">
              SHIRTS COMING SOON
            </p>
          </div>

          <div className="max-w-230 py-12 max-md:py-8">
            <p className="hidden max-md:blockc mb-5 text-[10px] font-bold uppercase tracking-[.16em] text-[#d6c4ef]">
              YOUR ARTWORK. ON A SHIRT.
            </p>
            <h1 className="font-display text-[clamp(78px,11vw,164px)] leading-[.76] tracking-[-.09em]">
              PUT YOUR
              <br />
              <span className="text-purple">ART</span> OUT THERE.
            </h1>
          </div>

          <div className="flex items-end justify-between gap-6 max-md:flex-col max-md:items-stretch">
            <Link
              href="/submit"
              className="group flex min-h-20 w-full max-w-190 items-center justify-between gap-6 bg-paper px-6 text-ink transition-colors hover:bg-purple hover:text-paper max-md:min-h-17 max-md:px-5"
            >
              <span className="font-display text-[clamp(24px,3vw,42px)] leading-none tracking-[-.04em]">
                SUBMIT YOUR ARTWORK
              </span>
              <ArrowRight className="size-8 shrink-0 transition-transform group-hover:translate-x-1" />
            </Link>
            <p className="max-w-90 pb-2 text-[10px] uppercase leading-relaxed tracking-[.14em] text-[#d8d5cc] max-md:pb-0">
              ANYONE CAN SUBMIT.
              <br />
              ANY STYLE. ANY COLOUR.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-[24%_76%] border-b border-ink max-md:grid-cols-1">
        <div className="flex items-center border-r border-ink px-[12%] py-12 text-[10px] uppercase tracking-[.16em] max-md:border-b max-md:border-r-0">
          WHAT IS GRAPHIC.
        </div>
        <div className="px-[9%] py-16 max-md:px-[7%] max-md:py-12">
          <h2 className="max-w-220 font-display text-[clamp(50px,6.4vw,94px)] leading-[.88] tracking-[-.065em]">
            NOT ANOTHER
            <br />
            PLAIN TEE.
          </h2>
          <p className="mt-7 max-w-170 text-[clamp(17px,1.5vw,21px)] leading-[1.55]">
            GRAPHIC. invites people to submit original artwork for consideration
            in its first collection. Selected work may become part of VOL. 001.
            You keep ownership of your original artwork.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-3 border-b border-ink max-md:grid-cols-1">
        {[
          [
            "01",
            "SEND YOUR WORK",
            "Upload one original design and tell us who made it.",
          ],
          [
            "02",
            "WE REVIEW IT",
            "GRAPHIC. reviews every submission for VOL. 001.",
          ],
          [
            "03",
            "WE TALK",
            "If selected, we discuss edits, credit, terms and commercial licensing separately.",
          ],
        ].map(([number, title, copy]) => (
          <article
            key={number}
            className="min-h-90 border-r border-ink px-[9%] py-12 last:border-r-0 max-md:min-h-0 max-md:border-b max-md:border-r-0 max-md:last:border-b-0"
          >
            <span className="text-[10px] text-purple">{number}</span>
            <h2 className="mt-16 font-display text-[34px] leading-none tracking-[-.04em] max-md:mt-10">
              {title}
            </h2>
            <p className="mt-5 max-w-105 leading-relaxed text-[#706d66]">
              {copy}
            </p>
          </article>
        ))}
      </section>

      <section className="grid min-h-130 grid-cols-[58%_42%] bg-purple text-paper max-md:grid-cols-1">
        <div className="flex flex-col justify-center px-[9%] py-16 max-md:px-[7%] max-md:py-12">
          <p className="mb-6 text-[10px] uppercase tracking-[.16em]">
            YOUR DESIGN. YOUR COLOURS. YOUR RULES.
          </p>
          <h2 className="font-display text-[clamp(58px,7vw,104px)] leading-[.84] tracking-[-.07em]">
            WE JUST
            <br />
            PUT IT ON
            <br />A TEE.
          </h2>
          <Link
            href="/submit"
            className="mt-9 inline-flex min-h-13 w-fit items-center justify-between gap-9 bg-paper px-5 text-[11px] font-bold uppercase tracking-[.08em] text-ink transition-transform hover:-translate-y-0.75"
          >
            Submit your design <ArrowRight size={18} />
          </Link>
        </div>
        <div className="relative min-h-130 max-md:min-h-85">
          <Image
            src="/graphic-campaign.webp"
            alt="GRAPHIC. campaign artwork"
            fill
            sizes="(max-width: 767px) 100vw, 42vw"
            className="object-cover"
          />
        </div>
      </section>
    </main>
  );
}
