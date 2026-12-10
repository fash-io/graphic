import type { Metadata } from "next";
import CheckoutForm from "@/components/checkout-form";
import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { shippingZones } from "@/lib/db/schema";
import { getStandardTeePriceNgn } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Checkout | GRAPHIC.",
  description: "Place your GRAPHIC. order for the shirts in your bag.",
};

export default async function CheckoutPage() {
  const standardPriceNgn = await getStandardTeePriceNgn();
  const zones = process.env.DATABASE_URL
    ? await db
        .select({
          slug: shippingZones.slug,
          name: shippingZones.name,
          feeNgn: shippingZones.feeNgn,
          estimatedDelivery: shippingZones.estimatedDelivery,
        })
        .from(shippingZones)
        .where(eq(shippingZones.active, true))
        .orderBy(asc(shippingZones.id))
    : [];

  return (
    <main className="min-h-screen bg-paper">

      <div className="mx-auto max-w-295 px-[4.2%] pb-22.5 pt-17.5 max-md:px-[5%] max-md:pb-15 max-md:pt-12">
        <header className="flex flex-col gap-3">
          <p className="text-[9px] font-bold tracking-[.13em] text-[#706d66]">
            SECURE CHECKOUT / VOL. 001
          </p>
          <h1 className="mb-10 mt-2 font-display text-[clamp(52px,7vw,92px)] font-normal leading-[.88] tracking-[-.07em] max-md:mb-7.5 max-md:text-[clamp(48px,14vw,64px)]">
            Almost yours.
          </h1>
        </header>
        <CheckoutForm standardPriceNgn={standardPriceNgn} shippingZones={zones} />
      </div>
    </main>
  );
}
