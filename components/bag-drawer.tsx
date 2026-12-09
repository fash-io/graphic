"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { X } from "lucide-react";
import { lineKey, MAX_QUANTITY_PER_LINE, useBag } from "@/lib/bag";
import { formatNgn, formatUsd } from "@/lib/money";

const quantityOptions = Array.from(
  { length: MAX_QUANTITY_PER_LINE },
  (_, index) => index + 1,
);

export default function BagDrawer() {
  const { items, units, isOpen, closeBag, setQuantity, removeItem } = useBag();

  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeBag();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeBag]);

  if (!isOpen) return null;

  const totalNgn = items.reduce(
    (sum, item) => sum + item.priceNgn * item.quantity,
    0,
  );
  const totalUsd = items.reduce(
    (sum, item) => sum + item.priceUsd * item.quantity,
    0,
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-ink/60">
      <div className="absolute inset-0" aria-hidden="true" onClick={closeBag} />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
        className="relative flex h-full w-full max-w-md flex-col gap-6 overflow-y-auto bg-paper p-6 text-ink"
      >
        <header className="flex items-center justify-between gap-4 border-b border-ink pb-4">
          <h2
            id="bag-title"
            className="font-display text-3xl tracking-[-0.03em]"
          >
            Your bag
          </h2>
          <button
            type="button"
            onClick={closeBag}
            aria-label="Close bag"
            className="p-2"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed">Nothing in the bag yet.</p>
            <Link
              href="/shop"
              onClick={closeBag}
              className="inline-flex min-h-12 items-center justify-center bg-ink px-4 text-[10px] uppercase tracking-[.08em] text-paper"
            >
              Pick a shirt from Vol. 001
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex flex-col gap-5">
              {items.map((item) => (
                <li
                  key={lineKey(item)}
                  className="grid grid-cols-[88px_1fr] gap-4 border-b border-ink pb-5"
                >
                  <div className="relative aspect-[4/5] overflow-hidden border border-ink bg-paper">
                    <Image
                      src={item.image}
                      alt=""
                      fill
                      sizes="88px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeBag}
                          className="text-sm leading-snug underline underline-offset-4"
                        >
                          {item.name}
                        </Link>
                        <span className="text-xs">Size {item.size}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(lineKey(item))}
                        className="text-xs underline underline-offset-4"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <label className="flex items-center gap-2 text-xs">
                        <span>Qty</span>
                        <select
                          value={item.quantity}
                          onChange={(event) =>
                            setQuantity(
                              lineKey(item),
                              Number(event.target.value),
                            )
                          }
                          className="border border-ink bg-paper px-2 py-1 text-sm text-ink"
                        >
                          {quantityOptions.map((value) => (
                            <option key={value} value={value}>
                              {value}
                            </option>
                          ))}
                        </select>
                      </label>
                      <span className="text-sm">
                        {formatNgn(item.priceNgn * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-auto flex flex-col gap-4 border-t border-ink pt-4">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-xs tracking-[0.1em]">
                  {units} {units === 1 ? "shirt" : "shirts"}
                </span>
                <span className="font-display text-3xl">
                  {formatNgn(totalNgn)}
                </span>
              </div>
              <p className="text-right text-sm">
                {formatUsd(totalUsd)} outside Nigeria
              </p>
              <Link
                href="/checkout"
                onClick={closeBag}
                className="flex items-center justify-between bg-purple px-5 py-4 text-[12px] tracking-[0.12em] text-paper transition-colors hover:bg-ink"
              >
                <span>Checkout</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
