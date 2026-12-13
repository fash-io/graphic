"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  MAX_QUANTITY_PER_LINE,
  MAX_UNITS_PER_ORDER,
  useBag,
  type BagProduct,
} from "@/lib/bag";
import { SIZES, type Size } from "@/lib/sizes";
import { track } from "@vercel/analytics/react";
import { X } from "lucide-react";

export default function AddToBagForm({ product, available = true }: { product: BagProduct; available?: boolean }) {
  const { items, units, addItem, openBag } = useBag();
  const [size, setSize] = useState<Size | null>(null);
  const [colour, setColour] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const sizeGuideTrigger = useRef<HTMLButtonElement>(null);
  const sizeGuideClose = useRef<HTMLButtonElement>(null);
  const quantityId = useId();
  const sizeGroupName = useId();

  const selectedVariant = product.variants?.find((variant) =>
    variant.size === size && (!colour || variant.colour === colour)
  );
  const availableColours = Array.from(new Set(
    (product.variants ?? [])
      .filter((variant) => variant.size === size)
      .map((variant) => variant.colour),
  ));
  const inLine =
    items.find((item) => item.slug === product.slug && item.size === size &&
      (!selectedVariant || (item.variantId === selectedVariant.id)))
      ?.quantity ?? 0;
  const maxSelectable = Math.max(
    0,
    Math.min(
      MAX_QUANTITY_PER_LINE - inLine,
      MAX_UNITS_PER_ORDER - units,
      selectedVariant?.preorderQuantity ?? Number.MAX_SAFE_INTEGER,
    ),
  );
  const selected = Math.min(quantity, maxSelectable);
  const quantityOptions = Array.from(
    { length: maxSelectable },
    (_, index) => index + 1,
  );

  useEffect(() => {
    if (!sizeGuideOpen) return;
    const previousFocus = document.activeElement;
    sizeGuideClose.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSizeGuideOpen(false);
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = sizeGuideClose.current;
      if (!focusable) return;
      if (event.shiftKey && document.activeElement === focusable) {
        event.preventDefault();
        focusable.focus();
      } else if (!event.shiftKey && document.activeElement === focusable) {
        event.preventDefault();
        focusable.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [sizeGuideOpen]);

  function handleAddToBag() {
    if (!size) {
      setMessage("Choose a size first.");
      return;
    }
    if (product.variants?.length && !selectedVariant) {
      setMessage("Choose an available colour.");
      return;
    }
    if (selectedVariant && selectedVariant.preorderQuantity < selected) {
      setMessage("That variant is out of preorder quantity.");
      return;
    }
    const added = addItem(
      product,
      size,
      selected,
      selectedVariant ? { id: selectedVariant.id, colour: selectedVariant.colour } : undefined,
    );
    if (added === 0) {
      setMessage(
        `Your bag is full. Each order holds up to ${MAX_UNITS_PER_ORDER} shirts.`,
      );
      return;
    }
    setMessage(
      added === selected
        ? `${added} ${size} added to your bag.`
        : `Only ${added} ${size} added. Each order holds up to ${MAX_UNITS_PER_ORDER} shirts.`,
    );
    track("add_to_bag", { product: product.slug, size, quantity: added });
    openBag();
  }

  return (
    <div className="flex flex-col gap-5">
      <button
        ref={sizeGuideTrigger}
        type="button"
        onClick={() => setSizeGuideOpen(true)}
        className="w-fit border-b border-ink text-[11px] tracking-widest"
      >
        Size guide
      </button>
      <fieldset className="flex flex-col gap-2">
        <legend className="text-[11px] tracking-widest text-ink">Size</legend>
        <div className="flex flex-wrap gap-2">
          {(product.variants?.length
            ? Array.from(new Set(product.variants.map((variant) => variant.size))) as Size[]
            : SIZES
          ).map((option) => (
            <label key={option} className="cursor-pointer">
              <input
                type="radio"
                name={sizeGroupName}
                value={option}
                checked={size === option}
                onChange={() => {
                  setSize(option)
                  setColour("")
                }}
                className="peer sr-only"
              />
              <span className="flex h-11 min-w-11 items-center justify-center border border-ink px-3 text-sm text-ink transition-colors peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-purple">
                {option}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {(product.variants?.length ?? 0) > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-[11px] tracking-widest text-ink">Colour</legend>
          <div className="flex flex-wrap gap-2">
            {availableColours.map((option) => (
              <label key={option} className="cursor-pointer">
                <input
                  type="radio"
                  name={`${sizeGroupName}-colour`}
                  value={option}
                  checked={colour === option}
                  onChange={() => setColour(option)}
                  className="peer sr-only"
                />
                <span className="flex h-11 min-w-20 items-center justify-center border border-ink px-3 text-sm text-ink peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-purple">
                  {option}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-2">
        <label
          htmlFor={quantityId}
          className="text-[11px] tracking-widest text-ink"
        >
          Quantity
        </label>
        <select
          id={quantityId}
          value={selected}
          onChange={(event) => setQuantity(Number(event.target.value))}
          disabled={maxSelectable === 0}
          className="w-28 border border-ink bg-paper px-3 py-2 text-sm text-ink"
        >
          {quantityOptions.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={handleAddToBag}
        disabled={!available || maxSelectable === 0}
        className="flex items-center justify-between bg-purple px-5 py-4 text-left text-[12px] tracking-[0.12em] text-paper transition-colors hover:bg-ink disabled:opacity-60"
      >
        <span>{available ? "Add to bag" : "Preorder closed"}</span>
        <span aria-hidden="true">&rarr;</span>
      </button>

      <p role="status" aria-live="polite" className="min-h-5 text-sm text-ink">
        {message}
      </p>
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-end bg-ink/60 md:items-stretch">
          <button
            type="button"
            aria-label="Close size guide"
            className="absolute inset-0"
            onClick={() => setSizeGuideOpen(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            className="relative max-h-[88svh] w-full overflow-y-auto bg-paper p-6 text-ink md:h-full md:max-w-md"
          >
            <header className="flex items-center justify-between border-b border-ink pb-4">
              <h2 id="size-guide-title" className="font-display text-3xl">Size &amp; fit guide</h2>
              <button ref={sizeGuideClose} type="button" aria-label="Close size guide" onClick={() => setSizeGuideOpen(false)} className="p-2">
                <X size={20} />
              </button>
            </header>
            <p className="mt-5 text-sm leading-relaxed">
              This style has one oversized unisex fit in XS–XXL. We do not have
              approved sample measurements yet, so we will not guess garment
              dimensions. The chart below is a size availability guide, not a
              measurement chart.
            </p>
            <div className="mt-5 overflow-x-auto border-y border-ink">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-ink">
                    <th className="py-3">Size</th>
                    <th className="py-3">Fit</th>
                    <th className="py-3">Garment measurements</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZES.map((option) => (
                    <tr key={option} className="border-b border-[#bbb7aa]">
                      <th className="py-3">{option}</th>
                      <td className="py-3">Oversized unisex</td>
                      <td className="py-3">Pending approved sample</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-6">
              <h3 className="text-[10px] font-bold uppercase tracking-widest">
                Compare a tee you already own
              </h3>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
                <li>Lay a similar T-shirt flat without stretching it.</li>
                <li>Measure across the chest, just below the armholes.</li>
                <li>Measure from the highest shoulder point to the hem.</li>
                <li>Compare those numbers with the final chart once samples are measured.</li>
              </ol>
              <p className="mt-4 text-xs leading-relaxed text-[#706d66]">
                We will replace this notice with verified garment measurements
                after the physical sample is measured.
              </p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
