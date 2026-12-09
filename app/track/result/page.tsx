import Link from "next/link";
import InteriorHeader from "@/components/interior-header";

export default function TrackingResultPage() {
  return (
    <main className="overflow-hidden bg-paper">
      <InteriorHeader label="Tracking navigation" />
      <section className="flex min-h-[540px] flex-col items-start justify-center px-[7%] py-[70px]">
        <p className="text-[9px] tracking-[.12em] text-purple">SECURE LOOKUP</p>
        <h1 className="max-w-[900px] font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
          No verified order was found.
        </h1>
        <p className="mb-7 mt-[26px] max-w-[620px] leading-relaxed">
          Guest tracking will become live after orders are connected to a secure
          lookup service. Do not share public order references alone.
        </p>
        <Link
          href="/track"
          className="inline-flex min-h-[52px] items-center justify-between gap-9 border border-current bg-ink px-5 text-[11px] font-bold uppercase tracking-[.08em] text-paper transition-transform hover:-translate-y-[3px]"
        >
          Try another lookup
        </Link>
      </section>
    </main>
  );
}
