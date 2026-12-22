import Image from "next/image";

const creators = [
  {
    name: "Tapeworm Press",
    work: "Print / collage",
    image: "/creators/tapeworm-press.webp",
  },
  {
    name: "Sunny Side Down",
    work: "Illustration",
    image: "/creators/sunny-side-down.webp",
  },
  {
    name: "Mono Mother",
    work: "Linework",
    image: "/creators/mono-mother.webp",
  },
  {
    name: "Bad Weather Club",
    work: "Graphic design",
    image: "/creators/bad-weather-club.webp",
  },
];

export default function CreatorSpotlight() {
  return (
    <section
      className="px-[4.2%] py-25 pb-27.5 max-md:px-[5%] max-md:py-17 max-md:pb-18"
      id="creators"
      aria-labelledby="creators-title"
    >
      <header className="mb-11.5 grid grid-cols-[36%_64%] items-end max-[1000px]:grid-cols-[30%_70%] max-md:block">
        <p className="mb-5.5 text-[10px] font-bold uppercase tracking-[0.16em]">
          FICTIONAL CREATOR PREVIEW / 4 PROFILES
        </p>
        <h2
          id="creators-title"
          className="font-display text-[clamp(52px,6.8vw,98px)] font-normal leading-[.88] tracking-[-.07em] max-md:text-[clamp(44px,12vw,58px)]"
        >
          Good ideas come
          <br />
          from everywhere.
        </h2>
      </header>
      <div className="grid grid-cols-4 gap-4 max-md:grid-cols-2 max-md:gap-x-2.25 max-md:gap-y-6.5">
        {creators.map((creator, index) => (
          <article
            className={index % 2 === 1 ? "mt-10.5 max-md:mt-7" : ""}
            key={creator.name}
          >
            <div className="group relative aspect-4/5 overflow-hidden bg-[#d8d5cd]">
              <Image
                src={creator.image}
                alt={`${creator.name} artwork`}
                fill
                sizes="(max-width: 600px) 50vw, 25vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
              />
              <span className="absolute left-2.5 top-2.5 grid size-8 place-items-center rounded-full border border-ink bg-paper text-[9px]">
                0{index + 1}
              </span>
            </div>
            <div className="mt-2.5 flex justify-between gap-2.5 border-t border-ink pt-2.5 max-md:block">
              <h3 className="text-[13px]">{creator.name}</h3>
              <p className="text-[9px] uppercase text-[#706d66] max-md:mt-1">
                Fictional / {creator.work}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
