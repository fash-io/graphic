import type { Metadata } from "next";
import InteriorHeader from "@/components/interior-header";

export const metadata: Metadata = {
  title: "Track an order | GRAPHIC.",
  description: "Securely look up a GRAPHIC. guest order.",
};

export default function TrackPage() {
  return (
    <main className="overflow-hidden bg-paper">
      <InteriorHeader label="Tracking navigation" />
      <section className="grid min-h-[620px] grid-cols-[1.1fr_.9fr] items-center gap-[70px] px-[7%] py-[70px] max-md:grid-cols-1 max-md:gap-10 max-md:py-14.5">
        <header>
          <p className="mb-5 text-[9px] tracking-[.12em] text-purple">
            ORDER TRACKING
          </p>
          <h1 className="font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
            Where is
            <br />
            it now?
          </h1>
        </header>
        <form
          className="flex flex-col gap-3"
          action="/track/result"
          method="get"
        >
          <label
            htmlFor="reference"
            className="text-[9px] uppercase tracking-widest"
          >
            Order reference
          </label>
          <input
            id="reference"
            name="reference"
            type="text"
            required
            placeholder="GRP-000000"
            className="h-13.5 border-0 border-b-2 border-ink bg-transparent text-base"
          />
          <label
            htmlFor="verification"
            className="text-[9px] uppercase tracking-widest"
          >
            Email or phone
          </label>
          <input
            id="verification"
            name="verification"
            type="text"
            required
            placeholder="The address used at checkout"
            className="h-13.5 border-0 border-b-2 border-ink bg-transparent text-base"
          />
          <button
            type="submit"
            className="mt-4 min-h-13.5 border-0 bg-ink text-[10px] uppercase tracking-widest text-paper"
          >
            Track order
          </button>
        </form>
      </section>
    </main>
  );
}
