import type { Metadata } from "next";
import { CareLabel } from "@/components/care-label";
import { CtaBand } from "@/components/cta-band";
import { PageCover } from "@/components/page-cover";

export const metadata: Metadata = {
  title: "About",
  description:
    "GRAPHIC. is a creative platform for people with something worth putting on a T-shirt. How VOL. 001 works, and what happens to your artwork when you send it.",
};

export default function AboutPage() {
  return (
    <>
      <PageCover
        src="/images/tee-stack.webp"
        alt="A close blue-duotone crop of a white T-shirt printed with a hand-drawn eye and stars, from a folded stack on a workbench."
      />

      <section className="mx-auto max-w-360 px-5 pt-8 sm:px-8 lg:px-12 lg:pt-12">
        <div className="grid items-end gap-x-10 gap-y-8 lg:grid-cols-12">
          <h1 className="display text-[clamp(3.5rem,9.2vw,8.75rem)] leading-[0.82] lg:col-span-8">
            <span className="block rise">The world</span>
            <span className="block rise rise-1">is the</span>
            <span className="block rise rise-2">Designer.</span>
          </h1>
          <div className="rise rise-3 lg:col-span-4 lg:pb-2">
            <p className="max-w-[40ch] text-[1.0625rem] leading-[1.62] sm:text-[1.125rem]">
              GRAPHIC. is a creative platform for people with something worth
              putting on a T-shirt. VOL. 001 is its first collection, and every
              design in it will start as a submission from this open call.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-360 px-5 pt-20 sm:px-8 lg:px-12 lg:pt-32">
        <div className="grid gap-x-10 gap-y-8 border-t-[1.5px] border-ink pt-5 lg:grid-cols-12">
          <figure className="lg:col-span-9">
            <blockquote>
              <p className="display text-[clamp(2.7rem,6.6vw,6.25rem)] leading-[0.86]">
                &ldquo;Good ideas don&apos;t need an invitation.&rdquo;
              </p>
            </blockquote>
            <figcaption className="tag mt-6 text-muted">
              The only manifesto we have
            </figcaption>
          </figure>
        </div>

        <div className="mt-10 grid gap-x-10 gap-y-8 lg:mt-12 lg:grid-cols-12">
          <div className="prose-ink lg:col-span-6 lg:col-start-5">
            <p>
              The world has enough ideas. We want to find the ones that belong
              on a T-shirt. Anyone can submit artwork for consideration;
              selection is based on the work and what the collection needs, not
              on follower count or who you know.
            </p>
            <p>
              GRAPHIC. is a small, independent project. It is not a marketplace,
              an agency or a print-on-demand shop. VOL. 001 is a first run, and
              it only exists if good work turns up in the inbox.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-360 px-5 pt-20 sm:px-8 lg:px-12 lg:pt-28">
        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <h2 className="display text-[clamp(2.6rem,5.4vw,4.9rem)] leading-[0.85]">
              The part people skip.
            </h2>
            <div className="prose-ink mt-6">
              <p>
                So we printed it on a care label. This is what sending a design
                does and does not mean for your work.
              </p>
            </div>
            <p className="caption mt-6 max-w-[36ch]">
              Read it twice if you like. It is meant to be kept.
            </p>
          </div>
          <div className="lg:col-span-7">
            <CareLabel />
          </div>
        </div>
      </section>

      <div className="pt-20 pb-24 lg:pt-28 lg:pb-32">
        <CtaBand
          lines={["Put your work", "out there."]}
          buttonLabel="Send your artwork"
          href="/submit"
          note="Every submission is reviewed for VOL. 001. One design per ticket."
          secondary={{
            href: "mailto:graphicsteestore@gmail.com",
            label: "graphicsteestore@gmail.com",
          }}
        />
      </div>
    </>
  );
}
