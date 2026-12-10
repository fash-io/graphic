"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { lineKey, useBag } from "@/lib/bag";
import { formatNgn } from "@/lib/money";
import { track } from "@vercel/analytics/react";
import { calculateNgnOrderTotal } from "@/lib/pricing-config.mjs";

type CheckoutStatus = "idle" | "submitting" | "error";
type ShippingZone = {
  slug: string;
  name: string;
  feeNgn: number;
  estimatedDelivery: string;
};
type PaymentReview = {
  authorizationUrl: string;
  totalNgn: number;
  deliveryFeeNgn: number;
  amountNgn: number;
};

export default function CheckoutForm({
  standardPriceNgn,
  shippingZones,
}: {
  standardPriceNgn: number;
  shippingZones: ShippingZone[];
}) {
  const { items, units, clearBag } = useBag();
  const [status, setStatus] = useState<CheckoutStatus>("idle");
  const [message, setMessage] = useState("");
  const [paymentReview, setPaymentReview] = useState<PaymentReview | null>(null);
  const [selectedZone, setSelectedZone] = useState("");
  const nameId = useId();
  const emailId = useId();
  const addressId = useId();
  const phoneId = useId();
  const zoneId = useId();
  const stateId = useId();
  const instructionsId = useId();

  const totalNgn = calculateNgnOrderTotal(units, standardPriceNgn, 0).subtotalNgn;
  const selectedShippingZone = shippingZones.find(
    (zone) => zone.slug === selectedZone,
  );
  const estimatedTotalNgn = selectedShippingZone
    ? calculateNgnOrderTotal(
        units,
        standardPriceNgn,
        selectedShippingZone.feeNgn,
      ).amountNgn
    : null;
  const isSubmitting = status === "submitting";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const details = new FormData(event.currentTarget);
    setStatus("submitting");
    setMessage("");

    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: details.get("name"),
        email: details.get("email"),
        address: details.get("address"),
        phone: details.get("phone"),
        zone: details.get("zone"),
        state: details.get("state"),
        deliveryInstructions: details.get("deliveryInstructions"),
        items: items.map((item) => ({
          slug: item.slug,
          size: item.size,
          quantity: item.quantity,
          variantId: item.variantId,
          colour: item.colour,
        })),
      }),
    });
    const result: {
      id?: number;
      authorizationUrl?: string;
      totalNgn?: number;
      deliveryFeeNgn?: number;
      amountNgn?: number;
      error?: string;
    } = await response
      .json()
      .catch(() => ({}));

    if (
      !response.ok ||
      !result.id ||
      !result.authorizationUrl ||
      !Number.isSafeInteger(result.totalNgn) ||
      !Number.isSafeInteger(result.deliveryFeeNgn) ||
      !Number.isSafeInteger(result.amountNgn)
    ) {
      setStatus("error");
      setMessage(result.error ?? "Something went wrong. Try again.");
      return;
    }

    setPaymentReview({
      authorizationUrl: result.authorizationUrl,
      totalNgn: result.totalNgn!,
      deliveryFeeNgn: result.deliveryFeeNgn!,
      amountNgn: result.amountNgn!,
    });
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <p className="text-lg leading-relaxed text-ink">Your bag is empty.</p>
        <Link
          href="/shop"
          className="inline-flex min-h-12 items-center justify-center bg-ink px-4 text-[10px] uppercase tracking-[.08em] text-paper"
        >
          Pick a shirt from Vol. 001
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 md:grid-cols-2">
      <section
        aria-labelledby="order-summary-title"
        className="flex h-fit flex-col gap-5"
      >
        <h2
          id="order-summary-title"
          className="text-[11px] tracking-[0.12em] text-ink"
        >
          Order summary
        </h2>
        <ul className="flex flex-col gap-3 border-y border-ink py-4">
          {items.map((item) => (
            <li
              key={lineKey(item)}
              className="flex items-baseline justify-between gap-4 text-sm text-ink"
            >
              <span>
                {item.name} / {item.size}{item.colour ? ` / ${item.colour}` : ""} &times; {item.quantity}
              </span>
              <span>{formatNgn(standardPriceNgn * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-sm text-ink">
              {units} {units === 1 ? "shirt" : "shirts"}
            </span>
            <span className="font-display text-3xl text-ink">
              {formatNgn(totalNgn)}
            </span>
          </div>
          <dl className="grid gap-2 border-t border-ink pt-3 text-sm text-ink">
            <div className="flex justify-between gap-4">
              <dt>Delivery</dt>
              <dd>
                {selectedShippingZone
                  ? formatNgn(selectedShippingZone.feeNgn)
                  : "Select a delivery zone"}
              </dd>
            </div>
            {selectedShippingZone && (
              <div className="flex justify-between gap-4 font-bold">
                <dt>Total before payment</dt>
                <dd>{formatNgn(estimatedTotalNgn!)}</dd>
              </div>
            )}
          </dl>
          <p className="text-right text-xs text-[#706d66]">
            Delivery is charged separately. You will review the exact total before going to Paystack.
          </p>
        </div>
      </section>

      {paymentReview && (
        <section
          aria-labelledby="payment-review-title"
          className="flex flex-col gap-5 border border-ink bg-[#e6e2d8] p-5 md:col-start-2"
        >
          <h2 id="payment-review-title" className="font-display text-2xl">
            Review your total
          </h2>
          <dl className="grid gap-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt>Shirts</dt>
              <dd>{formatNgn(paymentReview.totalNgn)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt>Delivery</dt>
              <dd>{formatNgn(paymentReview.deliveryFeeNgn)}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-ink pt-3 text-base font-bold">
              <dt>Total payable</dt>
              <dd>{formatNgn(paymentReview.amountNgn)}</dd>
            </div>
          </dl>
          <p className="text-sm leading-relaxed">
            Paystack will charge the total shown above. No payment has been made yet.
          </p>
          <button
            type="button"
            onClick={() => {
              track("begin_checkout", { units, totalNgn: paymentReview.amountNgn });
              clearBag();
              window.location.assign(paymentReview.authorizationUrl);
            }}
            className="flex min-h-12 items-center justify-between bg-purple px-5 py-4 text-left text-[12px] tracking-[0.12em] text-paper transition-colors hover:bg-ink"
          >
            <span>Proceed to Paystack — {formatNgn(paymentReview.amountNgn)}</span>
            <span aria-hidden="true">&rarr;</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPaymentReview(null);
              setStatus("idle");
              setMessage("");
            }}
            className="w-fit border-b border-ink py-2 text-[10px] font-bold uppercase tracking-[.1em]"
          >
            Change delivery details
          </button>
        </section>
      )}

      <form
        onSubmit={handleSubmit}
        hidden={Boolean(paymentReview)}
        className="flex flex-col gap-5"
        aria-label="Delivery details"
      >
        <div className="flex flex-col gap-2">
          <label
            htmlFor={nameId}
            className="text-[11px] tracking-widest text-ink"
          >
            Full name
          </label>
          <input
            id={nameId}
            name="name"
            type="text"
            required
            autoComplete="name"
            maxLength={120}
            className="border border-ink bg-paper px-3 py-2 text-sm text-ink"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor={emailId}
            className="text-[11px] tracking-widest text-ink"
          >
            Email
          </label>
          <input
            id={emailId}
            name="email"
            type="email"
            required
            autoComplete="email"
            maxLength={254}
            className="border border-ink bg-paper px-3 py-2 text-sm text-ink"
          />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label
              htmlFor={phoneId}
              className="text-[11px] tracking-widest text-ink"
            >
              Phone
            </label>
            <input
              id={phoneId}
              name="phone"
              type="tel"
              required
              autoComplete="tel"
              maxLength={30}
              className="border border-ink bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={stateId} className="text-[11px] tracking-widest text-ink">
              State
            </label>
            <input
              id={stateId}
              name="state"
              type="text"
              required
              autoComplete="address-level1"
              maxLength={100}
              className="border border-ink bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label
              htmlFor={zoneId}
              className="text-[11px] tracking-widest text-ink"
            >
              Delivery zone
            </label>
            <select
              id={zoneId}
              name="zone"
              required
              value={selectedZone}
              onChange={(event) => setSelectedZone(event.target.value)}
              className="border border-ink bg-paper px-3 py-2 text-sm text-ink"
            >
              <option value="" disabled>
                Select a zone
              </option>
              {shippingZones.map((zone) => (
                <option key={zone.slug} value={zone.slug}>
                  {zone.name} — {formatNgn(zone.feeNgn)}
                  {zone.estimatedDelivery ? ` (${zone.estimatedDelivery})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={instructionsId} className="text-[11px] tracking-widest text-ink">
              Delivery instructions (optional)
            </label>
            <textarea
              id={instructionsId}
              name="deliveryInstructions"
              rows={2}
              maxLength={300}
              className="border border-ink bg-paper px-3 py-2 text-sm text-ink"
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor={addressId}
            className="text-[11px] tracking-widest text-ink"
          >
            Delivery address
          </label>
          <textarea
            id={addressId}
            name="address"
            required
            rows={3}
            autoComplete="street-address"
            maxLength={300}
            className="border border-ink bg-paper px-3 py-2 text-sm text-ink"
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center justify-between bg-purple px-5 py-4 text-left text-[12px] tracking-[0.12em] text-paper transition-colors hover:bg-ink disabled:opacity-60"
        >
          <span>
            {isSubmitting
              ? "Preparing your total"
              : "Review total before paying"}
          </span>
          <span aria-hidden="true">&rarr;</span>
        </button>

        <p
          role={status === "error" ? "alert" : "status"}
          aria-live="polite"
          className="min-h-5 text-sm text-ink"
        >
          {message}
        </p>
      </form>
    </div>
  );
}
