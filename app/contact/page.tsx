import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { PageCover } from "@/components/page-cover";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach GRAPHIC. about artwork submissions.",
};

const ROUTES = [
  {
    label: "Sending artwork",
    text: "The job ticket is the fastest way to reach a person. Every ticket is read for VOL. 001.",
    href: "/submit",
    linkLabel: "Open the job ticket",
  },
  {
    label: "Ownership and review",
    text: "What a submission does and doesn't mean for your work, printed where you'd look for washing instructions.",
    href: "/about",
    linkLabel: "Read the care label",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageCover
        src="/images/hero-person.webp"
        alt="A person seen from behind in a print studio, wearing a white T-shirt with a spiral sun pulled by hand in blue ink on the back."
        width={900}
        height={1200}
        glyph="C"
      />

      <section className="mx-auto max-w-360 px-5 pt-8 pb-20 sm:px-8 lg:px-12 lg:pt-12 lg:pb-28">
        <div className="grid items-start gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="display text-[clamp(3.6rem,10.4vw,9.75rem)] leading-[0.82] tracking-[-0.02em]">
              <span className="block rise">Talk</span>
              <span className="block rise rise-1">to us.</span>
            </h1>
          </div>

          <div className="rise rise-2 lg:col-span-6 lg:pt-3">
            <p className="max-w-[48ch] text-[1.0625rem] leading-[1.62] sm:text-[1.125rem]">
              For a direct question, email{" "}
              <a className="link" href="mailto:graphicsteestore@gmail.com">
                graphicsteestore@gmail.com
              </a>
              . For artwork submissions, the job ticket is the fastest route:
              add your question to the notes and we&apos;ll reply to the email
              you give us.
            </p>

            <dl className="mt-10 border-t-[1.5px] border-ink">
              {ROUTES.map((route) => (
                <div
                  key={route.href}
                  className="grid gap-x-8 gap-y-2 border-b border-ink/25 py-6 sm:grid-cols-[11rem_minmax(0,1fr)]"
                >
                  <dt className="tag pt-1 text-muted">{route.label}</dt>
                  <dd>
                    <p className="max-w-[46ch] text-[0.9375rem] leading-[1.65]">
                      {route.text}
                    </p>
                    <Link
                      href={route.href}
                      className="link mt-3 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium"
                    >
                      {route.linkLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </dd>
                </div>
              ))}
            </dl>

            <p className="caption mt-6 max-w-[46ch]">
              Need to change or withdraw something you sent? Email{" "}
              <a className="link" href="mailto:graphicsteestore@gmail.com">
                graphicsteestore@gmail.com
              </a>{" "}
              with the ticket reference.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
