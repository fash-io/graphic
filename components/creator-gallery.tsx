import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

type Submission = {
  serial: string;
  title: string;
  creator: string;
  handle: string;
  medium: string;
  image: string;
  alt: string;
};

const submissions: Submission[] = [
  {
    serial: "C—01",
    title: "Lungs of lime",
    creator: "Tapeworm Press",
    handle: "@tapeworm.press",
    medium: "SCREENPRINT",
    image: "/creators/tapeworm-press.webp",
    alt: "Torn-paper collage in acid lime, red and black with halftone dots on a cream background.",
  },
  {
    serial: "C—02",
    title: "Sunny side down",
    creator: "Egg Club Studio",
    handle: "@sunnysidedown",
    medium: "RISO",
    image: "/creators/sunny-side-down.webp",
    alt: "Grinning hand-drawn fried egg in yellow and red outline with black ink and a misregistered print.",
  },
  {
    serial: "C—03",
    title: "Hand me a rose",
    creator: "Lou Ferrante",
    handle: "@lou.draws",
    medium: "LINE / TWO COLOR",
    image: "/creators/mono-mother.webp",
    alt: "Black line portrait of a hand holding a rose, with a cobalt blue accent behind it.",
  },
  {
    serial: "C—04",
    title: "Forecast: loud",
    creator: "Bad Weather Club",
    handle: "@badweather.club",
    medium: "STORM / SCREENPRINT",
    image: "/creators/bad-weather-club.webp",
    alt: "Cartoon storm clouds with lightning bolts and raindrops in red, lime and black on pale pink.",
  },
];

export default function CreatorGallery() {
  return (
    <section
      className="bg-paper px-[4.2%] py-20 max-md:px-[5%] max-md:py-14.5"
      id="wall"
      aria-labelledby="gallery-title"
    >
      <div className="mb-10 grid grid-cols-[1fr_1fr] items-end gap-8 max-md:grid-cols-1">
        <div>
          <span className="text-[9px] uppercase tracking-[.12em]">
            Creator submissions / Vol. 01
          </span>
          <h2
            id="gallery-title"
            className="mt-4 font-display text-[clamp(52px,7vw,100px)] leading-[.88] tracking-[-.07em]"
          >
            Off the
            <br />
            <span className="text-purple">open call.</span>
          </h2>
        </div>
        <p className="max-w-110 leading-relaxed">
          Picked from the community wall. Every print credits the person who
          made it.
        </p>
      </div>
      <div
        className="overflow-x-auto pb-5"
        role="region"
        aria-label="Creator submissions. Scroll sideways to see more."
        tabIndex={0}
      >
        <ul className="flex w-max gap-4">
          {submissions.map((item) => (
            <li key={item.serial}>
              <figure className="w-[min(320px,72vw)]">
                <div className="relative aspect-4/5 overflow-hidden bg-[#dedbd3]">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 820px) 72vw, 22vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 bg-ink px-2 py-1 text-[9px] text-paper">
                    {item.serial}
                  </span>
                </div>
                <figcaption className="flex items-start justify-between gap-3 border-t border-ink py-3">
                  <div>
                    <small className="text-[9px] uppercase tracking-[.08em]">
                      {item.medium} / {item.creator}
                    </small>
                    <h3 className="mt-2 font-display text-xl">{item.title}</h3>
                  </div>
                  <span className="text-[40px]">{item.handle}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      <a
        className="mt-7 inline-flex items-center gap-2 border-b border-ink pb-1 text-[11px] font-bold tracking-widest"
        href="#submit"
      >
        SEND YOURS <ArrowUpRight size={17} />
      </a>
    </section>
  );
}
