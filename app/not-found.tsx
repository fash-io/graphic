import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { PageCover } from "@/components/page-cover";

export default function NotFound() {
  return (
    <>
      <PageCover
        className="cover-misprint"
        glyph={
          <>
            G<span>#</span>
          </>
        }
      >
        <span
          aria-hidden="true"
          className="cover-mark cover-mark-page cover-mark-ghost"
        >
          G<span>#</span>
        </span>
        <span
          aria-hidden="true"
          className="cover-mark cover-mark-page cover-mark-stamp"
        >
          G<span>#</span>
        </span>
      </PageCover>

      <section className="mx-auto max-w-[1440px] px-5 pt-10 pb-20 sm:px-8 lg:px-12 lg:pt-14 lg:pb-28">
        <div className="grid items-end gap-x-10 gap-y-8 lg:grid-cols-12">
          <h1 className="display text-[clamp(3.8rem,11vw,10.5rem)] leading-[0.82] lg:col-span-8">
            <span className="block rise">Off</span>
            <span className="block rise rise-1">register.</span>
          </h1>

          <div className="lg:col-span-4 lg:pb-2">
            <p className="max-w-[40ch] text-[1.0625rem] leading-[1.62] sm:text-[1.125rem]">
              That page isn&apos;t in this run. The ink slipped, or the link is older than the site.
              Either way, nothing here needs fixing on your end.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href="/" className="btn">
                Back to the sheet
                <ArrowRight className="btn-arrow h-[1.2rem] w-[1.2rem]" />
              </Link>
              <Link href="/submit" className="link inline-flex min-h-11 items-center text-[0.9375rem]">
                Send artwork instead
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
