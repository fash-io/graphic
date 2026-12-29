import type { ReactNode } from "react";
import { Stamp } from "@/components/stamp";

type LegalSheetProps = {
  slugLeft: string;
  slugRight: string;
  title: string;
  draft?: boolean;
  intro?: ReactNode;
  children: ReactNode;
};

export function LegalSheet({ slugLeft, slugRight, title, draft, intro, children }: LegalSheetProps) {
  return (
    <section className="mx-auto max-w-[1440px] px-5 pt-8 pb-20 sm:px-8 lg:px-12 lg:pt-10 lg:pb-28">
      <div className="relative">
        <div className="tag mb-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-b border-ink/30 pb-3 text-muted">
          <p>{slugLeft}</p>
          <p>{slugRight}</p>
        </div>

        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h1 className="display text-[clamp(3.4rem,7.4vw,6.75rem)] leading-[0.83]">{title}</h1>
            {draft ? (
              <div className="mt-8">
                <Stamp top="Working draft" bottom="Read the notes" tilt="-4deg" size="sm" />
              </div>
            ) : null}
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            {intro ? (
              <div className="border-[1.5px] border-ink bg-surface p-5 text-[0.9375rem] leading-[1.65] sm:p-6">
                {intro}
              </div>
            ) : null}
            <div className="prose-ink mt-8 flex flex-col gap-9">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LegalBlock({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h2 className="display text-[clamp(1.6rem,2.6vw,2.1rem)] leading-[0.95]">{title}</h2>
      <div className="mt-2.5 flex flex-col gap-3 text-[0.9375rem] leading-[1.65]">{children}</div>
    </div>
  );
}
