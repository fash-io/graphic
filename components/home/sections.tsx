import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import { cn } from "@/lib/utils";

const STEPS = [
  {
    label: "Inbox",
    title: "Send it in.",
    body: "Fill in the job ticket: one design, a title and a way to reach you. PNG, JPG or PDF, up to 10 MB.",
  },
  {
    label: "Review",
    title: "We look at it.",
    body: "Every submission is reviewed for VOL. 001. If it isn't right for this run, that's all it means.",
  },
  {
    label: "Agree",
    title: "If it fits, we talk.",
    body: "Edits, credit, fee and commercial licence are agreed separately, in writing, before anything goes on a shirt.",
  },
];

export function Manifesto() {
  return (
    <section className="mx-auto max-w-360 px-5 pt-16 sm:px-8 lg:px-12 lg:pt-24">
      <h2 className="display text-[clamp(2.5rem,10.5vw,9.9rem)] leading-[0.84] tracking-[-0.02em]">
        Not another plain tee.
      </h2>

      <div className="mt-10 grid gap-x-10 gap-y-6 border-t-[1.5px] border-ink pt-5 lg:mt-12 lg:grid-cols-12">
        <div className="prose-ink lg:col-span-5">
          <p>
            GRAPHIC. invites people to send in original artwork for
            consideration in its first collection. Selected work may become part
            of VOL. 001, printed for the first run.
          </p>
        </div>
        <div className="prose-ink lg:col-span-5 lg:col-start-7">
          <p>
            You keep ownership of your original artwork. Nothing gets printed,
            sold or licensed without a separate agreement with you first.
          </p>
        </div>
      </div>
    </section>
  );
}

type WallPlateProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  ratio: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
};

function WallPlate({
  src,
  alt,
  width,
  height,
  ratio,
  className,
  imgClassName,
  priority = false,
}: WallPlateProps) {
  return (
    <figure className={className}>
      <div className={cn("relative overflow-hidden bg-paper", ratio)}>
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={cn(
            "absolute inset-0 h-full w-full object-cover select-none",
            imgClassName,
          )}
        />
      </div>
    </figure>
  );
}

export function Wall() {
  return (
    <section className="mx-auto max-w-360 px-5 pt-20 sm:px-8 lg:px-12 lg:pt-28">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-12 lg:items-end">
        <h2 className="display text-[clamp(2.7rem,7.4vw,6.75rem)] leading-[0.84] lg:col-span-8">
          Every print starts as a file somebody sent in.
        </h2>
        <div className="lg:col-span-4 lg:pb-1">
          <p className="max-w-[40ch] text-[1rem] leading-[1.6]">
            The actual line-up is still being chosen. The shirts shown here are
            specimens, test pulls and archive references — not confirmed VOL.
            001 shirts.
          </p>
          <Link
            href="/submit"
            className="link mt-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold"
          >
            Open the job ticket
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="mt-4 grid gap-x-10 gap-y-10 lg:grid-cols-12">
        <WallPlate
          className="lg:col-span-7"
          ratio="aspect-[4/5]"
          src="/images/hero-person.webp"
          width={900}
          height={1200}
          alt="Archive reference: a person seen from behind in a print studio, wearing a white T-shirt with a spiral sun pulled by hand in blue ink on the back."
          imgClassName="object-[50%_36%]"
          priority
        />

        <div className="flex flex-col gap-10 lg:col-span-5">
          <WallPlate
            ratio="aspect-square"
            src="/images/tee-stack.webp"
            width={1000}
            height={1000}
            alt="Test-pull reference: a folded stack of white T-shirts, the top shirt printed with a hand-drawn eye and stars."
          />

          <div className="border-t-[1.5px] border-ink pt-5">
            <p className="display text-[clamp(1.9rem,3vw,2.6rem)] leading-[0.92]">
              We do things differently.
            </p>
            <p className="mt-3 max-w-[38ch] text-[1rem] leading-[1.6]">
              We bring original artwork from different creative minds onto
              clothing. Different people, different ideas, one shared
              collection.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-x-10 gap-y-8 lg:mt-14 lg:grid-cols-12 lg:items-end">
        <WallPlate
          className="lg:col-span-6"
          ratio="aspect-[4/3]"
          src="/images/squeegee.webp"
          width={1000}
          height={1000}
          alt="Studio specimen reference: hands pulling a squeegee of blue ink across a silkscreen on a worn wooden workbench."
          imgClassName="object-[50%_40%]"
        />

        <div className="lg:col-span-6">
          <p className="display text-[clamp(2.4rem,5.4vw,5rem)] leading-[0.85]">
            If it fits, it gets printed.
          </p>
          <p className="mt-4 max-w-[44ch] text-[1rem] leading-[1.6]">
            Selected work is agreed with you first — edits, credit, fee and
            licence, in writing — and only then does it go on a screen.
          </p>
        </div>
      </div>
    </section>
  );
}

export function Workflow() {
  return (
    <section className="mx-auto max-w-360 px-5 pt-20 sm:px-8 lg:px-12 lg:pt-28">
      <h2 className="display text-[clamp(2.7rem,7.2vw,6.5rem)] leading-[0.84]">
        How VOL.{" "}
        <span className="font-sans font-black tabular-nums tracking-[0.04em]">
          001
        </span>{" "}
        gets made.
      </h2>

      <ol className="mt-10 grid gap-12 border-t-[1.5px] border-ink pt-6 lg:mt-14 lg:grid-cols-12 lg:items-start lg:gap-x-10 lg:gap-y-24">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className={cn(
              "relative lg:col-span-4 lg:border-r max-lg:border-b pb-10",
              index === 2 && "lg:border-r-0 max-lg:border-b-0",
            )}
          >
            <div className="px-1">
              <div className="mb-5 flex items-center gap-3">
                <span className="h-2 w-2 bg-blue" aria-hidden="true" />
                <span className="tag text-muted">{step.label}</span>
              </div>
              <h3 className="display text-[clamp(2.4rem,3.4vw,3.2rem)] leading-[0.9]">
                {step.title}
              </h3>
              <p className="mt-3 max-w-[52ch] text-[1.1rem] leading-[1.6]">
                {step.body}
              </p>
              {index === 2 ? (
                <p className="mt-5 border-t border-ink/25 pt-4 text-[0.875rem] leading-relaxed text-muted">
                  The written agreement states edition size, credit, fee or
                  royalty model, and edit sign-off.
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8 border-t-[1.5px] border-ink pt-5">
        <p className="tag text-muted">Before you send</p>
        <p className="mt-3 max-w-[76ch] text-[0.9375rem] leading-[1.65]">
          Flat or separated artwork is accepted. Full creative uploads are
          welcome; the spot-color palette (cream, black, white) is still being
          decided. Placement can be front, back or both, with final placement
          agreed separately. Rolling until full; February 27 is the target.
        </p>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <p className="max-w-[44ch] text-[1rem] leading-[1.6] text-muted">
          Sending more than one idea? Fill in a fresh ticket for each design.
        </p>
        <Link href="/submit" className="btn">
          Send your artwork
          <ArrowRight className="btn-arrow h-[1.2rem] w-[1.2rem]" />
        </Link>
      </div>
    </section>
  );
}
