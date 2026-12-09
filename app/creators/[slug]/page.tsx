import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import InteriorHeader from "@/components/interior-header";
import { catalog } from "@/lib/catalog";

const creators = {
  "tapeworm-press": {
    name: "Tapeworm Press",
    handle: "@tapeworm.press",
    medium: "Print / collage",
    image: "/creators/tapeworm-press.png",
    bio: "Collage, print, and torn-paper graphics made for the wall.",
  },
  "sunny-side-down": {
    name: "Sunny Side Down",
    handle: "@sunnysidedown",
    medium: "Illustration",
    image: "/creators/sunny-side-down.png",
    bio: "Bright, oddball illustration with a cheerful point of view.",
  },
  "mono-mother": {
    name: "Mono Mother",
    handle: "@lou.draws",
    medium: "Linework",
    image: "/creators/mono-mother.png",
    bio: "Line-led work, sharp portraits, and hand-drawn detail.",
  },
  "bad-weather-club": {
    name: "Bad Weather Club",
    handle: "@badweather.club",
    medium: "Graphic design",
    image: "/creators/bad-weather-club.png",
    bio: "Weather reports from the loud end of the visual spectrum.",
  },
};

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const creator = creators[slug as keyof typeof creators];
  return creator
    ? { title: `${creator.name} | GRAPHIC.`, description: creator.bio }
    : { title: "Creator | GRAPHIC." };
}

export default async function CreatorProfilePage({ params }: Props) {
  const { slug } = await params;
  const creator = creators[slug as keyof typeof creators];
  if (!creator)
    return (
      <main className="overflow-hidden bg-paper">
        <InteriorHeader label="Creator navigation" />
        <section className="flex min-h-[540px] flex-col items-start justify-center px-[7%] py-[70px]">
          <h1 className="mb-6 font-display text-[clamp(54px,8vw,112px)] leading-[.84] tracking-[-.075em]">
            Creator not found.
          </h1>
          <Link href="/creators" className="underline underline-offset-4">
            Back to creators
          </Link>
        </section>
      </main>
    );
  const related = catalog.filter((item) => item.creator === creator.name);

  return (
    <main className="overflow-hidden bg-paper">
      <InteriorHeader
        label="Creator navigation"
        links={[
          { label: "Shop", href: "/shop" },
          { label: "Archive", href: "/archive" },
          { label: "About", href: "/about" },
        ]}
      />
      <section className="grid min-h-[620px] grid-cols-[48%_52%] bg-ink text-paper max-md:grid-cols-1 max-md:grid-rows-[430px_410px]">
        <div className="flex flex-col justify-end px-[9%] py-[70px] max-md:row-start-1 max-md:px-[7%] max-md:py-12">
          <p className="mb-4.5 text-[9px] uppercase tracking-[.12em] text-purple">
            {creator.medium}
          </p>
          <h1 className="font-display text-[clamp(58px,7vw,100px)] font-normal leading-[.88] tracking-[-.07em] max-md:text-[clamp(52px,14vw,72px)]">
            {creator.name}
          </h1>
          <strong className="mt-5 text-[11px]">{creator.handle}</strong>
        </div>
        <div className="relative min-h-[620px] max-md:row-start-2 max-md:min-h-[410px]">
          <Image
            src={creator.image}
            alt={`${creator.name} featured artwork`}
            fill
            sizes="(max-width: 760px) 100vw, 52vw"
            priority
            className="object-cover"
          />
        </div>
      </section>
      <section className="grid min-h-90 grid-cols-[25%_75%] px-[4.2%] py-[70px] max-md:block max-md:min-h-[320px] max-md:px-[7%] max-md:py-[52px]">
        <p className="text-[9px] tracking-[.12em] text-purple">
          ABOUT THE WORK
        </p>
        <blockquote className="m-0 max-w-[900px] font-display text-[clamp(44px,5.5vw,76px)] leading-[.94] tracking-[-.055em] max-md:mt-6 max-md:text-[clamp(42px,12vw,58px)]">
          {creator.bio}
        </blockquote>
      </section>
      {related.length > 0 && (
        <section className="border-t border-ink bg-paper px-[4.2%] py-20 max-md:px-[5%] max-md:py-14.5">
          <header className="mb-8 flex items-end justify-between max-md:block">
            <div>
              <p className="mb-4 text-[9px] tracking-[.12em]">
                GRAPHIC. VOL. 001
              </p>
              <h2 className="font-display text-[clamp(48px,6vw,82px)] font-normal leading-[.88] tracking-[-.06em] max-md:text-[clamp(48px,13vw,64px)]">
                Featured work
              </h2>
            </div>
          </header>
          <div className="grid grid-cols-3 gap-4 max-md:grid-cols-2 max-md:gap-x-2 max-md:gap-y-5.5">
            {related.map((item) => (
              <Link
                href={`/products/${item.slug}`}
                key={item.slug}
                className="group"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 760px) 50vw, 30vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                </div>
                <h3 className="mb-1 mt-3">{item.name}</h3>
                <p className="flex items-center gap-2 text-[10px]">
                  View piece <ArrowRight size={15} />
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
