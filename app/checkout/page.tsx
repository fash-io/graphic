import type { Metadata } from "next";
import Link from "next/link";
import CheckoutForm from "@/components/checkout-form";

export const metadata: Metadata = {
  title: "Checkout | GRAPHIC.",
  description: "Place your GRAPHIC. order for the shirts in your bag.",
};

export default function CheckoutPage() {
  return (
    <main className="min-h-screen bg-paper">
      <nav
        className="flex h-20.5 items-center justify-between bg-ink px-[4.2%] text-paper max-md:h-17 max-md:px-[5%]"
        aria-label="Checkout navigation"
      >
        <Link
          href="/"
          className="text-[25px] font-bold leading-[.9] tracking-[-.07em] max-md:text-5.5"
          aria-label="GRAPHIC. home"
        >
          GRAPHIC<span className="text-purple">.</span>
        </Link>
        <Link
          href="/shop"
          className="border-b border-current pb-1 text-[10px] uppercase tracking-[.08em] max-md:text-[9px]"
        >
          Back to the shop
        </Link>
      </nav>

      <div className="mx-auto max-w-[1180px] px-[4.2%] pb-22.5 pt-[70px] max-md:px-[5%] max-md:pb-15 max-md:pt-12">
        <header className="flex flex-col gap-3">
          <p className="text-[10px] font-bold tracking-[.13em] text-[#706d66]">
            SECURE CHECKOUT / VOL. 001
          </p>
          <h1 className="mb-10 mt-2 font-display text-[clamp(52px,7vw,92px)] font-normal leading-[.88] tracking-[-.07em] max-md:mb-[30px] max-md:text-[clamp(48px,14vw,64px)]">
            Almost yours.
          </h1>
        </header>
        <CheckoutForm />
      </div>
    </main>
  );
}
