import type { Metadata } from "next";
import { PageCover } from "@/components/page-cover";
import { SubmitForm } from "@/components/submit-form";

export const metadata: Metadata = {
  title: "Send your artwork",
  description:
    "The job ticket for GRAPHIC. VOL. 001. Send one original design — any style, any medium, any colour. PNG, JPG or PDF up to 10 MB. You keep ownership.",
};

export default function SubmitPage() {
  return (
    <>
      <PageCover
        src="/images/squeegee.webp"
        alt="Close-up of hands pulling a squeegee of blue ink across a silkscreen on a worn wooden workbench."
        glyph="S"
      />

      <section className="mx-auto max-w-[1440px] px-5 pt-8 sm:px-8 lg:px-12 lg:pt-12">
        <div className="grid items-end gap-x-10 gap-y-6 lg:grid-cols-12">
          <h1 className="display text-[clamp(2.9rem,7.6vw,7rem)] leading-[0.83] lg:col-span-8">
            <span className="block rise">Got something</span>
            <span className="block rise rise-1">we should print?</span>
          </h1>
          <div className="rise rise-2 lg:col-span-4 lg:pb-1">
            <p className="max-w-[38ch] text-[1.0625rem] leading-[1.6]">
              One design per ticket. Any style, any medium, any colour. Fill it
              in, send it, and we&apos;ll look at it for VOL. 001.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-20 sm:px-8 lg:px-12 lg:pt-14 lg:pb-28">
        <SubmitForm />
      </section>
    </>
  );
}
