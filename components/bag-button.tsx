"use client";

import { ShoppingBag } from "lucide-react";
import { useBag } from "@/lib/bag";

export default function BagButton() {
  const { units, openBag } = useBag();
  const label = units === 1 ? "shirt" : "shirts";

  return (
    <button
      type="button"
      className="flex items-center gap-2 border-0 bg-transparent text-[11px] tracking-[0.05em]"
      onClick={openBag}
      aria-label={`Open shopping bag, ${units} ${label}`}
    >
      <ShoppingBag size={16} aria-hidden="true" /> BAG
      <b className="grid size-[25px] place-items-center rounded-full border border-current text-[9px]">
        {units.toString().padStart(2, "0")}
      </b>
    </button>
  );
}
