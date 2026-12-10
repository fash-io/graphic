import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { db } from '@/lib/db'
import { contentSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export default async function HomeHero() {
  let hero: Record<string, string> = {}
  if (process.env.DATABASE_URL) {
    try {
      const [row] = await db.select().from(contentSettings).where(eq(contentSettings.key, 'homepageHero')).limit(1)
      if (row?.value && typeof row.value === 'object') hero = row.value as Record<string, string>
    } catch {}
  }
  return (
    <section
      className="relative isolate grid h-svh min-h-[760px] max-h-[960px] overflow-hidden bg-ink text-paper max-md:min-h-[780px] max-md:max-h-[900px]"
      id="top"
      aria-labelledby="hero-title"
    >
      <Image
        src="/graphic-campaign.png"
        alt="Model wearing a GRAPHIC. T-shirt against a vivid red campaign backdrop"
        fill
        priority
        sizes="100vw"
        className="object-cover object-[58%_center] max-md:object-[66%_center]"
      />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[linear-gradient(90deg,rgba(17,17,17,.96)_0%,rgba(17,17,17,.9)_28%,rgba(17,17,17,.62)_48%,rgba(17,17,17,.04)_82%),linear-gradient(0deg,rgba(17,17,17,.56),transparent_38%)] max-md:bg-[linear-gradient(180deg,rgba(17,17,17,.2)_0%,rgba(17,17,17,.08)_28%,rgba(17,17,17,.2)_43%,#111_78%)]" />

      <div className="absolute bottom-[9%] right-[5%] z-[2] aspect-[4/5] w-[22%] rotate-[3deg] overflow-hidden border-[7px] border-paper bg-paper shadow-[14px_14px_0_rgba(128,68,200,.8)] max-md:bottom-auto max-md:left-[5%] max-md:right-auto max-md:top-[16%] max-md:w-[22%] max-md:border-4">
        <Image
          src="/graphic-print-wall.png"
          alt="A vivid collage of GRAPHIC. print and illustration references"
          fill
          priority
          sizes="(max-width: 767px) 25vw, 22vw"
          className="object-cover"
        />
      </div>

      <div className="relative z-[3] flex min-h-full flex-col justify-center px-[8.5%] pb-16 pt-32 max-md:justify-end max-md:px-[5%] max-md:pb-9 max-md:pt-[310px]">
        <div className="max-w-[760px]">
          <p className="mb-5 text-[10px] font-bold uppercase tracking-[.18em] text-[#d6c4ef]">
            GRAPHIC. / VOL. 001 / FOUR ORIGINAL DESIGNS
          </p>
          <h1
            id="hero-title"
            className="font-display text-[clamp(68px,7.8vw,120px)] font-normal leading-[.78] tracking-[-.085em] max-[1000px]:text-[clamp(64px,8.5vw,96px)] max-md:text-[clamp(54px,15vw,76px)] max-md:leading-[.84]"
          >
            {hero.headline ? (
              <>
                {hero.headline}
              </>
            ) : (
              <>
                THE WORLD
                <br />
                IS THE
                <br />
                <span className="text-purple">DESIGNER.</span>
              </>
            )}
          </h1>
          <p className="ml-1 mt-6 font-display text-[clamp(22px,2.5vw,34px)] leading-none tracking-[-.04em] text-[#e2d9f1] max-md:mt-4 max-md:text-[23px]">
            {hero.supportingHeadline ?? 'WE JUST PUT IT ON A TEE.'}
          </p>
        </div>

        <div className="mt-9 flex items-center gap-7 max-md:mt-6 max-md:flex-col max-md:items-start max-md:gap-5">
          <Link
            href={hero.primaryHref ?? '/shop'}
            className="inline-flex min-h-13 items-center justify-between gap-9 bg-paper px-5 text-[11px] font-bold uppercase tracking-[.08em] text-ink transition-transform hover:-translate-y-0.75 max-md:w-full max-md:max-w-[350px]"
          >
            {hero.primaryCta ?? 'Shop VOL. 001'} <ArrowRight size={18} />
          </Link>
          <Link
            href="#collection"
            className="inline-flex items-center gap-2 border-b border-current pb-1.25 text-[11px] uppercase tracking-[.08em] text-paper"
          >
            Meet the collection <ArrowDown size={16} />
          </Link>
        </div>

        <div className="mt-11 flex max-w-[760px] justify-between border-t border-white/35 pt-3 text-[9px] tracking-[.12em] max-md:mt-7">
          <span>NOT ANOTHER PLAIN TEE.</span>
          <span>001 / 004</span>
        </div>
      </div>
    </section>
  );
}
