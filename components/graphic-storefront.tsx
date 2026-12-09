"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, Menu, X } from "lucide-react";
import BagButton from "./bag-button";
import Price from "./price";

type Product = {
  slug: string;
  name: string;
  price: number;
  priceNgn: number;
  image: string;
  imageAlt: string;
  creator: string;
  number: string;
};

const products: Product[] = [
  {
    slug: "copy-machine-romance",
    name: "Copy Machine Romance",
    price: 28,
    priceNgn: 43500,
    image: "/products/copy-machine-romance.png",
    imageAlt: "Ivory graphic T-shirt with a rough red and black heart print",
    creator: "GRAPHIC. Studio",
    number: "001",
  },
  {
    slug: "flower-with-teeth",
    name: "Flower With Teeth",
    price: 28,
    priceNgn: 43500,
    image: "/products/flower-with-teeth.png",
    imageAlt: "Black T-shirt with a bright grinning flower print",
    creator: "Sunny Side Down",
    number: "002",
  },
  {
    slug: "something-is-wrong",
    name: "Something Is Wrong",
    price: 30,
    priceNgn: 46500,
    image: "/products/something-is-wrong.png",
    imageAlt: "Black T-shirt with a strange red and cream face print",
    creator: "Lou Ferrante",
    number: "003",
  },
  {
    slug: "too-much-feeling",
    name: "Too Much Feeling",
    price: 28,
    priceNgn: 43500,
    image: "/products/too-much-feeling.png",
    imageAlt: "Dusty pink T-shirt with an expressive red heart print",
    creator: "Tapeworm Press",
    number: "004",
  },
];

const creators = [
  {
    name: "Tapeworm Press",
    work: "Print / collage",
    image: "/creators/tapeworm-press.png",
  },
  {
    name: "Sunny Side Down",
    work: "Illustration",
    image: "/creators/sunny-side-down.png",
  },
  { name: "Mono Mother", work: "Linework", image: "/creators/mono-mother.png" },
  {
    name: "Bad Weather Club",
    work: "Graphic design",
    image: "/creators/bad-weather-club.png",
  },
];

const kickerClass = "mb-5.5 text-[10px] font-bold uppercase tracking-[0.16em]";
const actionClass =
  "inline-flex min-h-[52px] items-center justify-between gap-9 border border-current px-5 text-[11px] font-bold uppercase tracking-[0.08em] transition-colors duration-200 hover:-translate-y-[3px]";
const textLinkClass =
  "inline-flex items-center gap-2 border-b border-current pb-[5px] text-[11px] uppercase tracking-[0.08em]";

export default function GraphicStorefront({ showUsd }: { showUsd: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<
    "idle" | "done" | "error"
  >("idle");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const updateHeader = () => setScrolled(window.scrollY > 24);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  async function handleNewsletterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get("email");
    setNewsletterMessage("");
    let response: Response;
    try {
      response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch {
      setNewsletterStatus("error");
      setNewsletterMessage("Newsletter signup is temporarily unavailable.");
      return;
    }
    if (!response.ok) {
      setNewsletterStatus("error");
      setNewsletterMessage("Newsletter signup is temporarily unavailable.");
      return;
    }
    form.reset();
    setNewsletterStatus("done");
    setNewsletterMessage("You are on the list.");
  }

  return (
    <main className="overflow-hidden bg-paper">
      <header
        className={`absolute z-20 grid h-20.5 w-full grid-cols-[1fr_auto_1fr] items-center border-b border-[rgba(17,17,17,.18)] px-[4.2%] text-paper transition-[background,box-shadow] duration-200 max-md:h-17 max-md:grid-cols-[1fr_auto] max-md:px-[5%] ${scrolled ? "fixed border-[#3a3a3a] bg-ink shadow-[0_8px_24px_rgba(17,17,17,.12)]" : ""}`}
      >
        <Link
          href="/"
          className="text-[25px] font-bold leading-[.9] tracking-[-.07em] max-md:text-5.5"
          aria-label="GRAPHIC. home"
        >
          GRAPHIC<span className="text-purple">.</span>
        </Link>
        <nav
          className={`hidden gap-8 md:flex ${menuOpen ? "max-md:fixed max-md:inset-0 max-md:z-50 max-md:flex max-md:flex-col max-md:gap-4.5 max-md:bg-ink max-md:px-[8%] max-md:pb-15 max-md:pt-27.5" : ""}`}
          aria-label="Main navigation"
        >
          <button
            className="absolute right-[5%] top-5 hidden place-items-center border-0 bg-transparent text-paper max-md:grid"
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
          {[
            ["/shop", "01", "Shop"],
            ["/archive", "02", "Archive"],
            ["/creators", "03", "Creators"],
            ["/about", "04", "About"],
          ].map(([href, number, label]) => (
            <Link
              href={href}
              key={href}
              onClick={() => setMenuOpen(false)}
              className="flex items-start gap-1.75 text-[11px] uppercase tracking-[.06em] max-md:text-[50px] max-md:leading-[.9] max-md:tracking-[-.04em]"
            >
              <span className="text-[8px] text-[#cdb9ea] max-md:mt-1 max-md:text-[9px]">
                {number}
              </span>
              {label}
            </Link>
          ))}
        </nav>
        <div className="col-start-3 flex items-center justify-self-end gap-3 max-md:col-start-2">
          <BagButton />
          <button
            className="hidden place-items-center border-0 bg-transparent text-paper max-md:grid"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            <Menu />
          </button>
        </div>
      </header>

      <section
        className="relative isolate grid h-svh min-h-190 max-h-230 grid-cols-[54%_46%] bg-ink text-paper after:pointer-events-none after:absolute after:inset-0 after:z-2 after:bg-[linear-gradient(90deg,rgba(17,17,17,.48),transparent_58%,rgba(17,17,17,.12))] after:content-[''] max-md:h-svh max-md:min-h-[690px] max-md:max-h-[780px] max-md:grid-cols-1 max-md:after:bg-[linear-gradient(180deg,rgba(17,17,17,.25),transparent_44%,rgba(17,17,17,.72))]"
        id="top"
        aria-labelledby="hero-title"
      >
        <div className="absolute inset-0 right-[38%] overflow-hidden max-md:inset-0">
          <Image
            src="/graphic-campaign.png"
            alt="Campaign view of a graphic T-shirt"
            fill
            priority
            sizes="(max-width: 760px) 100vw, 54vw"
            className="object-cover object-[58%_center] max-md:object-[62%_center]"
          />
        </div>
        <div className="absolute bottom-[10%] right-[4.2%] z-[3] h-[58%] w-[38%] rotate-[2deg] overflow-hidden border-[8px] border-paper shadow-[15px_15px_0_rgba(128,68,200,.75)] max-md:hidden">
          <Image
            src="/graphic-print-wall.png"
            alt="Graphic print wall in the studio"
            fill
            priority
            sizes="(max-width: 760px) 42vw, 27vw"
            className="object-cover saturate-[.9] contrast-[1.05]"
          />
        </div>
        <div className="absolute left-[4.2%] top-[21%] z-4 max-w-230 max-md:left-[5%] max-md:right-[5%] max-md:top-[22%]">
          <p className={kickerClass}>GRAPHIC. / VOL. 001</p>
          <h1
            id="hero-title"
            className="text-shadow-sm text-shadow-black max-w-[830px] font-display text-[clamp(74px,9vw,142px)] font-normal leading-[.82] tracking-[-.075em] max-[1000px]:text-[clamp(65px,9vw,100px)] max-md:text-[clamp(55px,16.5vw,78px)] max-md:leading-[.86]"
          >
            The world is
            <br />
            the designer.
          </h1>
          <p className="ml-[10px] mt-[26px] font-display text-[clamp(27px,3.1vw,48px)] leading-none tracking-[-.04em] text-[#dcd7f0] max-md:ml-[3px] max-md:mt-4.5 max-md:text-[25px]">
            We just put it on a tee.
          </p>
        </div>
        <div className="absolute bottom-[8%] left-[4.2%] z-[5] flex items-center gap-7 max-md:bottom-[4.5%] max-md:left-[5%] max-md:right-[5%] max-md:justify-between">
          <Link
            href="/shop"
            className={`${actionClass} bg-paper text-ink max-md:max-w-[230px] max-md:flex-1`}
          >
            Shop Vol. 001 <ArrowRight size={18} />
          </Link>
          <Link href="/about" className={textLinkClass}>
            The story <ArrowDown size={16} />
          </Link>
        </div>
        <span className="absolute right-[4.2%] top-[105px] z-5 text-[9px] tracking-[.12em] max-md:right-[5%] max-md:top-[82px]">
          001 / 004
        </span>
      </section>

      <section className="grid min-h-[510px] grid-cols-[24%_76%] border-b border-ink max-md:min-h-[520px] max-md:grid-cols-[54px_1fr]">
        <div className="flex flex-col justify-between border-r border-ink px-[4.2%] py-[45px] text-[9px] tracking-[.13em] max-md:items-center max-md:px-3 max-md:py-7 max-md:[writing-mode:vertical-rl]">
          <span>THE FIRST ONE</span>
          <span>VOL. 001</span>
        </div>
        <div className="max-w-230 px-[11%] py-[74px] pr-[8%] max-md:px-[7%] max-md:py-14.5">
          <p className={kickerClass}>GRAPHIC. VOL. 001</p>
          <h2 className="mb-6 font-display text-[clamp(52px,6.6vw,92px)] font-normal leading-[.91] tracking-[-.065em] max-md:text-[clamp(46px,13vw,66px)]">
            Different ideas.
            <br />
            Different perspectives.
          </h2>
          <p className="mb-8.5 max-w-[620px] text-[clamp(17px,1.5vw,21px)] leading-[1.55] max-md:text-base">
            Four original graphics. One oversized fit. Made for the people who
            find good art everywhere except a plain T-shirt.
          </p>
          <Link href="/shop" className={`${actionClass} bg-ink text-paper`}>
            Explore the collection <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section
        className="px-[4.2%] py-25 pb-27.5 max-md:px-[5%] max-md:py-17 max-md:pb-18"
        id="shop"
        aria-labelledby="shop-title"
      >
        <header className="mb-12 flex items-end justify-between max-md:mb-8">
          <div>
            <p className={kickerClass}>VOL. 001 / THE COLLECTION</p>
            <h2
              id="shop-title"
              className="font-display text-[clamp(58px,7vw,104px)] font-normal leading-[.88] tracking-[-.07em] max-md:text-[clamp(50px,15vw,68px)]"
            >
              Shop the
              <br />
              good stuff.
            </h2>
          </div>
          <p className="mb-2 mr-[4%] text-xs leading-relaxed max-md:hidden">
            One fit. Oversized where it counts.
            <br />
            XS–XXL, subject to availability.
          </p>
        </header>
        <div className="grid grid-cols-12 items-start gap-5.5 max-[1000px]:gap-[14px] max-md:grid-cols-2 max-md:gap-x-[9px] max-md:gap-y-6">
          {products.map((product, index) => (
            <article
              key={product.slug}
              className={`col-span-3 max-md:col-span-1 ${index === 0 || index === 3 ? "mt-12 max-md:mt-0" : index === 2 ? "mt-6 max-md:mt-0" : index === 1 ? "max-md:mt-7" : ""}`}
            >
              <Link
                href={`/products/${product.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden bg-[#dedbd3] max-md:aspect-[3/4.15]"
                aria-label={`View ${product.name}`}
              >
                <Image
                  src={product.image}
                  alt={product.imageAlt}
                  fill
                  sizes="(max-width: 600px) 50vw, (max-width: 1000px) 33vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                />
                <span className="absolute left-3 top-3 z-2 bg-ink px-[9px] py-1.75 text-[9px] tracking-[.08em] text-paper max-md:left-1.75 max-md:top-1.75 max-md:px-1.75 max-md:py-[5px] max-md:text-[8px]">
                  G#{product.number}
                </span>
                <span className="absolute bottom-3 left-3 right-3 z-2 flex min-h-11 translate-y-2 items-center justify-between bg-paper px-3.5 text-[10px] uppercase tracking-[.08em] opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 max-md:hidden">
                  View piece <ArrowRight size={14} />
                </span>
              </Link>
              <div className="flex justify-between gap-3 pt-3.5 max-md:block">
                <div>
                  <p className="mb-1 text-[9px] uppercase tracking-[.08em] text-[#706d66] max-md:text-[8px]">
                    {product.creator}
                  </p>
                  <h3 className="text-sm leading-tight max-md:min-h-[35px] max-md:text-[13px]">
                    {product.name}
                  </h3>
                </div>
                <strong className="shrink-0 text-xs max-md:mt-1.5 max-md:block">
                  <Price usd={product.price} showUsd={showUsd} />
                </strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid min-h-[620px] grid-cols-[40%_60%] bg-ink text-paper max-md:min-h-[570px] max-md:grid-cols-[28%_72%]">
        <div className="grid place-items-center border-r border-[#3a3a3a] font-display text-[clamp(180px,24vw,340px)] leading-0 tracking-[-.12em] max-md:flex max-md:justify-center max-md:text-[74px] max-md:tracking-[-.08em] max-md:[writing-mode:vertical-rl]">
          G
          <span className="text-purple -translate-y-2.5 max-md:translate-y-0">
            #
          </span>
        </div>
        <div className="flex flex-col justify-center px-[10%] py-[70px] max-md:px-[8%] max-md:py-[55px]">
          <p className={kickerClass}>THE IDEA</p>
          <h2 className="mb-8 font-display text-[clamp(58px,7vw,104px)] font-normal leading-[.88] tracking-[-.07em] max-md:text-[clamp(44px,12.5vw,62px)]">
            The world is
            <br />
            the designer.
          </h2>
          <p className="mb-8.5 max-w-[600px] text-[clamp(17px,1.5vw,21px)] leading-[1.55] text-[#d8d6cf] max-md:text-[15px]">
            We bring interesting ideas and original artwork together, then turn
            them into tees worth wearing. Different artists. Different
            perspectives. Not another plain tee.
          </p>
          <Link href="/creators" className={`${textLinkClass} self-start`}>
            Meet the creators <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section
        className="px-[4.2%] py-25 pb-27.5 max-md:px-[5%] max-md:py-17 max-md:pb-18"
        id="creators"
        aria-labelledby="creators-title"
      >
        <header className="mb-[46px] grid grid-cols-[36%_64%] items-end max-[1000px]:grid-cols-[30%_70%] max-md:block">
          <p className={kickerClass}>THE PEOPLE BEHIND THE PRINTS</p>
          <h2
            id="creators-title"
            className="font-display text-[clamp(52px,6.8vw,98px)] font-normal leading-[.88] tracking-[-.07em] max-md:text-[clamp(44px,12vw,58px)]"
          >
            Good ideas come
            <br />
            from everywhere.
          </h2>
        </header>
        <div className="grid grid-cols-4 gap-4 max-md:grid-cols-2 max-md:gap-x-[9px] max-md:gap-y-[26px]">
          {creators.map((creator, index) => (
            <article
              className={index % 2 === 1 ? "mt-10.5 max-md:mt-7" : ""}
              key={creator.name}
            >
              <div className="group relative aspect-[4/5] overflow-hidden bg-[#d8d5cd]">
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
                  {creator.work}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid min-h-[650px] grid-cols-[52%_48%] bg-purple text-paper max-md:min-h-[620px] max-md:grid-cols-1 max-md:grid-rows-[58%_42%]">
        <div className="flex flex-col items-start justify-center px-[9%] py-[70px] max-md:row-start-1 max-md:px-[7%] max-md:py-12">
          <p className="mb-[30px] text-[9px] tracking-[.16em]">
            ONE MORE THING
          </p>
          <h2 className="mb-9.5 font-display text-[clamp(58px,7vw,100px)] font-normal leading-[.88] tracking-[-.07em] max-md:text-[clamp(48px,14vw,68px)]">
            You have enough
            <br />
            <span className="text-[#d6c4ef]">plain T-shirts.</span>
          </h2>
          <Link href="/shop" className={`${actionClass} bg-paper text-ink`}>
            Fix that <ArrowRight size={17} />
          </Link>
        </div>
        <div className="relative min-h-[650px] max-md:row-start-2 max-md:min-h-[260px]">
          <Image
            src="/graphic-print-wall.png"
            alt="A wall of graphic artwork"
            fill
            sizes="(max-width: 760px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </section>

      <section
        className="grid min-h-[330px] grid-cols-[1.15fr_.85fr] items-center gap-[50px] border-b border-ink bg-paper px-[7.5%] py-14.5 max-md:min-h-[430px] max-md:grid-cols-1 max-md:gap-8 max-md:px-[7%] max-md:py-[52px]"
        aria-labelledby="newsletter-title"
      >
        <div>
          <p className={kickerClass}>IN YOUR INBOX, OCCASIONALLY</p>
          <h2
            id="newsletter-title"
            className="font-display text-[clamp(48px,5.5vw,80px)] font-normal leading-[.9] tracking-[-.06em] max-md:text-[clamp(44px,12vw,58px)]"
          >
            Get the good stuff.
            <br />
            Not spam.
          </h2>
        </div>
        <form onSubmit={handleNewsletterSubmit}>
          <label
            htmlFor="newsletter-email"
            className="mb-2.5 block text-[9px] uppercase tracking-[.12em]"
          >
            Email address
          </label>
          <div className="grid grid-cols-[1fr_54px] border-b-2 border-ink">
            <input
              id="newsletter-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              className="h-14.5 w-full border-0 bg-transparent text-[17px] placeholder:text-[#8b887f]"
            />
            <button
              type="submit"
              aria-label="Subscribe to newsletter"
              className="grid place-items-center border-0 bg-ink text-paper"
            >
              <ArrowRight />
            </button>
          </div>
          <p
            role={newsletterStatus === "error" ? "alert" : "status"}
            aria-live="polite"
            className="mt-3 max-w-[460px] text-[10px] leading-snug text-[#706d66]"
          >
            {newsletterMessage ||
              "New volumes, creator features and preorder reminders. Unsubscribe anytime."}
          </p>
        </form>
      </section>

      <footer className="bg-ink px-[4.2%] pb-5.5 pt-[52px] text-paper max-md:px-[5%] max-md:pb-4.5 max-md:pt-12">
        <div className="max-md:grid flex min-h-45 grid-cols-[1fr_46%] items-end max-md:min-h-[310px] max-md:grid-cols-1 max-md:items-start max-md:gap-[55px] gap-4 max-md:gap-0">
          <Link
            href="/"
            className="font-display text-[clamp(88px,14vw,210px)] leading-[.7] tracking-[-.09em] max-md:text-[clamp(72px,14vw,100px)]"
            aria-label="GRAPHIC. home"
          >
            GRAPHIC.
          </Link>
          <div className="grid grid-cols-4 gap-5 max-md:max-w-110 w-full">
            <div className="flex flex-col gap-2">
              <p className="mb-2.5 text-[9px] uppercase tracking-[.12em] text-[#aaa79e]">
                Shop
              </p>
              <Link href="/shop" className="text-xs">
                Vol. 001
              </Link>
              <Link href="/archive" className="text-xs">
                Archive
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              <p className="mb-2.5 text-[9px] uppercase tracking-[.12em] text-[#aaa79e]">
                Company
              </p>
              <Link href="/creators" className="text-xs">
                Creators
              </Link>
              <Link href="/about" className="text-xs">
                About
              </Link>
            </div>
            <div className="col-span-2 flex flex-col gap-2">
              <p className="mb-2.5 text-[9px] uppercase tracking-[.12em] text-[#aaa79e]">
                Support
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-2">
                {[
                  ["FAQs", "/support/faqs"],
                  ["Contact", "/support/contact"],
                  ["Shipping", "/support/shipping"],
                  ["Privacy", "/privacy"],
                  ["Terms", "/terms"],
                ].map(([label, href]) => (
                  <Link href={href} key={href} className="text-xs">
                    {label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-14.5 grid grid-cols-3 border-t border-[#454545] pt-4 text-[9px] tracking-[.08em] max-md:grid-cols-[1fr_auto] max-md:gap-2.5">
          <span>© 2026 GRAPHIC.</span>
          <span className="text-center text-[#bfbcb2] max-md:hidden">
            NOT ANOTHER PLAIN TEE.
          </span>
          <span className="text-right font-bold text-purple">G#</span>
        </div>
      </footer>
    </main>
  );
}
