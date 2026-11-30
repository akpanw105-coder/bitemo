"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatNaira } from "@/lib/utils";

export function StickyCartBar() {
  const { totalItemsCount, subtotal, isLoaded } = useCart();

  if (!isLoaded || totalItemsCount === 0) {
    return null;
  }

  return (
    <aside
      aria-label="Floating order summary"
      className="fixed bottom-0 inset-x-0 z-40 px-4 sm:px-6 pb-4 pt-2 pointer-events-none"
    >
      <div className="max-w-4xl mx-auto pointer-events-auto">
        <Link
          href="/cart"
          className="flex items-center justify-between gap-4 rounded-2xl bg-espresso px-4 sm:px-6 py-3.5 sm:py-4 text-on-espresso shadow-[0_20px_40px_-12px_rgba(44,24,16,0.35)] border border-[#A53C00]/30 transition-all duration-200 hover:bg-[#382015] hover:scale-[1.01] active:scale-[0.99] group"
        >
          {/* Left Bag Count & Subtotal */}
          <div className="flex items-center gap-3 sm:gap-4">
            <span
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-light-primary text-white font-mono text-sm sm:text-base font-bold tabular-nums shadow-sm shrink-0"
              id="sticky-cart-count"
            >
              {totalItemsCount}
            </span>
            <div className="flex flex-col">
              <span className="font-label text-xs font-semibold text-[#FED8CA] uppercase tracking-wider flex items-center gap-1.5">
                <span>Tray Summary</span>
                <span className="hidden sm:inline-flex text-[10px] text-white/60">• Hot Lagos Dispatch</span>
              </span>
              <span
                className="font-mono text-base sm:text-xl font-bold tabular-nums text-white"
                id="sticky-cart-total"
              >
                {formatNaira(subtotal)}
              </span>
            </div>
          </div>

          {/* Right Action Button */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-xl bg-light-primary group-hover:bg-light-primary-container px-4 sm:px-5 py-2.5 font-label text-xs sm:text-sm font-semibold text-white shadow-md transition-colors">
              <span>Review Order & Checkout</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </Link>
      </div>
    </aside>
  );
}
