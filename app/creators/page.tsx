import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import InteriorHeader from "@/components/interior-header";

export const metadata: Metadata = {
  title: "Creators | GRAPHIC.",
  description: "Meet the artists and original artwork behind GRAPHIC.",
};

const creators = [
  {
    slug: "tapeworm-press",
    name: "Tapeworm Press",
    handle: "@tapeworm.press",
    medium: "Print / collage",
    image: "/creators/tapeworm-press.png",
    intro: "Collage, print, and torn-paper graphics made for the wall.",
  },
  {
    slug: "sunny-side-down",
    name: "Sunny Side Down",
    handle: "@sunnysidedown",
    medium: "Illustration",
    image: "/creators/sunny-side-down.png",
    intro: "Bright, oddball illustration with a cheerful point of view.",
  },
  {
    slug: "mono-mother",
    name: "Mono Mother",
    handle: "@lou.draws",
    medium: "Linework",
    image: "/creators/mono-mother.png",
    intro: "Line-led work, sharp portraits, and hand-drawn detail.",
  },
  {
    slug: "bad-weather-club",
    name: "Bad Weather Club",
    handle: "@badweather.club",
    medium: "Graphic design",
    image: "/creators/bad-weather-club.png",
    intro: "Weather reports from the loud end of the visual spectrum.",
  },
];

export default function CreatorsPage() {
  return (
    <main className="overflow-hidden bg-paper">
      <InteriorHeader
        label="Creators navigation"
        links={[
          { label: "Shop", href: "/shop" },
          { label: "Archive", href: "/archive" },
          { label: "About", href: "/about" },
        ]}
      />

      <header className="flex min-h-[410px] flex-col justify-end px-[4.2%] py-[70px] max-md:min-h-[330px] max-md:px-[5%] max-md:py-14.5">
        <p className="mb-6 text-[9px] tracking-[.13em]">
          THE PEOPLE BEHIND THE PRINTS
        </p>
        <h1 className="font-display text-[clamp(64px,8vw,118px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(52px,14vw,72px)]">
          Good ideas come
          <br />
          from everywhere.
        </h1>
      </header>

      <section className="border-t border-ink" aria-label="Creator directory">
        {creators.map((creator, index) => (
          <article
            className="grid min-h-140 grid-cols-[46%_54%] border-b border-ink even:[direction:rtl] even:[&>*]:[direction:ltr] max-md:min-h-0 max-md:grid-cols-1 max-md:[direction:ltr] max-md:[&>*]:[direction:ltr]"
            key={creator.slug}
          >
            <div className="relative min-h-140 max-md:min-h-[430px]">
              <Image
                src={creator.image}
                alt={`${creator.name} artwork`}
                fill
                sizes="(max-width: 760px) 100vw, 42vw"
                className="object-cover"
              />
              <span className="absolute left-4 top-4 grid size-9.5 place-items-center rounded-full border border-ink bg-paper text-[9px]">
                0{index + 1}
              </span>
            </div>
            <div className="flex flex-col items-start justify-center px-[12%] py-[70px] max-md:min-h-90 max-md:px-[7%] max-md:py-12">
              <p className="mb-4.5 text-[9px] uppercase tracking-[.12em] text-purple">
                {creator.medium}
              </p>
              <h2 className="font-display text-[clamp(48px,6vw,82px)] font-normal leading-[.88] tracking-[-.06em] max-md:text-[clamp(48px,13vw,68px)]">
                <Link href={`/creators/${creator.slug}`}>{creator.name}</Link>
              </h2>
              <strong className="mb-7 mt-4 text-[11px]">
                {creator.handle}
              </strong>
              <p className="mb-7 max-w-[520px] text-base leading-relaxed text-[#706d66]">
                {creator.intro}
              </p>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 border-b border-current pb-[5px] text-[11px] uppercase tracking-[.08em]"
              >
                View featured work <ArrowRight size={16} />
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="grid min-h-[300px] grid-cols-[58%_42%] items-center bg-ink px-[4.2%] py-15 text-paper max-md:grid-cols-1 max-md:gap-[30px] max-md:px-[7%] max-md:py-14.5">
        <div>
          <p className="mb-4 text-[9px] tracking-[.12em] text-[#aaa79e]">
            SUBMISSIONS
          </p>
          <h2 className="max-w-[700px] font-display text-[clamp(48px,6vw,82px)] font-normal leading-[.88] tracking-[-.06em] max-md:text-[clamp(48px,13vw,68px)]">
            Public submissions are paused.
          </h2>
        </div>
        <p className="max-w-[460px] leading-relaxed text-[#d3d0c7]">
          The submission process and rights terms are being prepared. No artwork
          is being accepted until the programme is ready.
        </p>
      </section>
    </main>
  );
}
