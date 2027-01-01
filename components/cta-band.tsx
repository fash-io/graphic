import Link from "next/link";
import { ArrowRight } from "@/components/icons";

type CtaBandProps = {
  lines: string[];
  buttonLabel: string;
  href: string;
  note: string;
  secondary?: { href: string; label: string };
};

export function CtaBand({
  lines,
  buttonLabel,
  href,
  note,
  secondary,
}: CtaBandProps) {
  return (
    <section className="on-blue relative overflow-hidden bg-blue text-paper">
      <div className="mx-auto max-w-360 px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="grid items-end gap-x-10 gap-y-10 lg:grid-cols-12">
          <h2 className="display text-[clamp(2.9rem,7.4vw,7.25rem)] leading-[0.82] lg:col-span-8">
            {lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </h2>
          <div className="lg:col-span-4 lg:justify-self-end">
            <div className="flex flex-col items-start gap-4">
              <Link href={href} className="btn btn-paper w-full sm:w-auto">
                {buttonLabel}
                <ArrowRight className="btn-arrow h-[1.15rem] w-[1.15rem]" />
              </Link>
              {secondary ? (
                secondary.href.startsWith("mailto:") ? (
                  <a
                    href={secondary.href}
                    className="link text-[0.9375rem] text-paper"
                  >
                    {secondary.label}
                  </a>
                ) : (
                  <Link
                    href={secondary.href}
                    className="link text-[0.9375rem] text-paper"
                  >
                    {secondary.label}
                  </Link>
                )
              ) : null}
              <p className="max-w-[34ch] text-[0.875rem] leading-relaxed text-paper">
                {note}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
