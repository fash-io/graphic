import type { Metadata } from "next";
import Link from "next/link";
import InteriorHeader from "@/components/interior-header";

export const metadata: Metadata = {
  title: "Account | GRAPHIC.",
  description: "Optional GRAPHIC. customer account and order history.",
};

export default function AccountPage() {
  return (
    <main className="overflow-hidden bg-paper">
      <InteriorHeader label="Account navigation" />
      <section className="grid min-h-140 grid-cols-2 items-center px-[7%] py-[70px] max-md:grid-cols-1 max-md:gap-8">
        <header>
          <p className="text-[9px] tracking-[.12em] text-purple">
            ACCOUNT / OPTIONAL
          </p>
          <h1 className="mt-4.5 font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
            Your orders.
          </h1>
        </header>
        <div>
          <p className="mb-6 leading-relaxed">
            Customer accounts are not required to browse or checkout.
          </p>
          <Link
            className="inline-flex min-h-[52px] items-center justify-between gap-9 border border-current bg-ink px-5 text-[11px] font-bold uppercase tracking-[.08em] text-paper transition-transform hover:-translate-y-[3px]"
            href="/track"
          >
            Track a guest order
          </Link>
        </div>
      </section>
    </main>
  );
}
