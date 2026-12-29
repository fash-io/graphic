import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { GHash } from "@/components/logo";

const DOCKET = [
  { label: "The call", value: "One original design" },
  { label: "Who can send", value: "Anyone" },
  { label: "The run", value: "VOL. 001" },
  { label: "What stays yours", value: "Ownership" },
];

export function HomeCover() {
  return (
    <figure className="cover cover-home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/tee-rack.webp"
        alt="A line of white T-shirts pegged along a wire, each screen-printed with a different oversized hand-drawn letter, seen in blue duotone."
        width={1100}
        height={825}
        fetchPriority="high"
        decoding="sync"
        className="cover-media"
      />

      <GHash className="cover-mark cover-mark-home" />

      <figcaption className="cover-note hidden sm:block">
        Proof rack, first pull — one colour of ink, pulled by hand.
      </figcaption>
    </figure>
  );
}

export function HomeTitle() {
  return (
    <section className="mx-auto max-w-360 px-5 pt-8 sm:px-8 lg:px-12 lg:pt-12">
      <h1 className="display text-[clamp(3.6rem,18.6vw,17.875rem)] leading-[0.84] tracking-[-0.022em]">
        <span className="block rise">Put your art</span>
        <span className="rise rise-1 flex items-baseline justify-between">
          <span>out</span>
          <span>there.</span>
        </span>
      </h1>

      <div className="mt-8 grid gap-x-10 gap-y-7 lg:mt-12 lg:grid-cols-12 lg:items-end">
        <p className="max-w-[48ch] text-[1.125rem] leading-[1.62] sm:text-[1.1875rem] lg:col-span-6">
          GRAPHIC. is an open call for original artwork. Send one design; if
          it&apos;s picked for VOL. 001, it gets printed on a cotton tee and
          credited to you. Any style, any colour, anyone.
        </p>
        <div className="flex flex-col items-start gap-4 lg:col-span-5 lg:col-start-8">
          <Link
            id="home-send-artwork"
            href="/submit"
            className="btn w-full sm:w-auto"
          >
            Send your artwork
            <ArrowRight className="btn-arrow h-[1.2rem] w-[1.2rem]" />
          </Link>
          <p className="max-w-[46ch] text-[0.9375rem] leading-relaxed text-muted">
            You keep ownership of your artwork.{" "}
            <Link href="/about" className="link text-ink">
              How reviewing works
            </Link>
          </p>
        </div>
      </div>

      <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t-[1.5px] border-ink pt-4 sm:gap-x-10 lg:mt-16 lg:grid-cols-4">
        {DOCKET.map((item) => (
          <div key={item.label}>
            <dt className="tag text-muted">{item.label}</dt>
            <dd className="display mt-2 text-[clamp(1.4rem,2.3vw,1.75rem)] leading-[0.95]">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
