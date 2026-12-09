"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { lineKey, useBag } from "@/lib/bag";
import { formatNgn, formatUsd } from "@/lib/money";

type CheckoutStatus = "idle" | "submitting" | "done" | "error";

export default function CheckoutForm() {
  const { items, units, clearBag } = useBag();
  const [status, setStatus] = useState<CheckoutStatus>("idle");
  const [message, setMessage] = useState("");
  const nameId = useId();
  const emailId = useId();
  const addressId = useId();
  const phoneId = useId();
  const zoneId = useId();

  const totalNgn = items.reduce(
    (sum, item) => sum + item.priceNgn * item.quantity,
    0,
  );
  const totalUsd = items.reduce(
    (sum, item) => sum + item.priceUsd * item.quantity,
    0,
  );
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
        items: items.map((item) => ({
          slug: item.slug,
          size: item.size,
          quantity: item.quantity,
        })),
      }),
    });
    const result: { id?: number; error?: string } = await response
      .json()
      .catch(() => ({}));

    if (!response.ok || !result.id) {
      setStatus("error");
      setMessage(result.error ?? "Something went wrong. Try again.");
      return;
    }

    clearBag();
    setStatus("done");
    setMessage(
      `Order #${result.id} is in. We will be in touch about delivery.`,
    );
  }

  if (status === "done") {
    return (
      <div className="flex flex-col gap-6">
        <p role="status" className="text-lg leading-relaxed text-ink">
          {message}
        </p>
        <Link
          href="/shop"
          className="inline-flex min-h-12 items-center justify-center bg-ink px-4 text-[10px] uppercase tracking-[.08em] text-paper"
        >
          Back to the shop
        </Link>
      </div>
    );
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
                {item.name} / {item.size} &times; {item.quantity}
              </span>
              <span>{formatNgn(item.priceNgn * item.quantity)}</span>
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
          <p className="text-right text-sm text-ink">
            {formatUsd(totalUsd)} outside Nigeria
          </p>
        </div>
      </section>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5"
        aria-label="Delivery details"
      >
        <div className="flex flex-col gap-2">
          <label
            htmlFor={nameId}
            className="text-[11px] tracking-[0.1em] text-ink"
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
            className="text-[11px] tracking-[0.1em] text-ink"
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
              className="text-[11px] tracking-[0.1em] text-ink"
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
            <label
              htmlFor={zoneId}
              className="text-[11px] tracking-[0.1em] text-ink"
            >
              Delivery zone
            </label>
            <select
              id={zoneId}
              name="zone"
              required
              className="border border-ink bg-paper px-3 py-2 text-sm text-ink"
              defaultValue=""
            >
              <option value="" disabled>
                Select a zone
              </option>
              <option value="lagos">Lagos</option>
              <option value="other-nigeria">Other Nigeria</option>
              <option value="pickup">Pickup — if confirmed</option>
            </select>
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label
            htmlFor={addressId}
            className="text-[11px] tracking-[0.1em] text-ink"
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
              ? "Checking payment setup"
              : "Continue to secure payment"}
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
