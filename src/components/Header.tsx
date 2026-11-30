"use client";

import Link from "next/link";
import { ShoppingBag, MapPin, Sparkles, Clock, ShieldCheck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatNaira } from "@/lib/utils";

export function Header({
  showCartBadge = true,
}: {
  showCartBadge?: boolean;
}) {
  const { totalItemsCount, subtotal, isLoaded } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-espresso text-on-espresso border-b border-espresso-soft shadow-md backdrop-blur-md bg-opacity-98">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Brand Lockup */}
        <div className="flex items-center gap-6">
          <Link
            href="/admin/login"
            className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md group"
          >
            <span
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#3C2217] border border-[#FE7952]/40 p-1.5 shadow-sm transition-transform duration-150 group-hover:scale-105 shrink-0"
              aria-hidden="true"
            >
              <img
                src="/brand/symbol-light.svg"
                alt="BITEMO Brand Mark"
                className="h-full w-full object-contain"
              />
            </span>
            <div className="flex flex-col">
              <span className="font-headline text-2xl font-bold tracking-tight text-white leading-none">
                BITEMO
              </span>
              <span className="font-label text-[10px] tracking-widest text-[#FED8CA] uppercase mt-0.5 font-semibold">
                Lagos Kitchen
              </span>
            </div>
          </Link>

          {/* Desktop Kitchen Status Pill */}
          <div className="hidden lg:flex items-center gap-2 pl-4 border-l border-espresso-soft/80 text-xs text-on-espresso-soft">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container/90 px-2.5 py-1 text-on-success-container font-label font-semibold">
              <span className="h-2 w-2 rounded-full bg-success animate-pulse" aria-hidden="true" />
              <span>Fresh Batch Ready</span>
            </span>
            <span className="flex items-center gap-1 text-[11px] text-[#E6DCD2]">
              <Clock className="w-3.5 h-3.5 text-light-primary" />
              <span>25–35 min dispatch</span>
            </span>
          </div>
        </div>

        {/* Desktop Quick Trust & Delivery Pill */}
        <div className="hidden md:flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-on-espresso-soft bg-espresso-soft/60 px-3 py-1.5 rounded-lg border border-espresso-soft">
            <MapPin className="w-3.5 h-3.5 text-light-primary" />
            <span className="font-medium text-white">Delivering across Lagos</span>
            <span className="text-[10px] text-[#FED8CA]">• Mainland & Island</span>
          </div>
        </div>

        {/* Cart Trigger Button */}
        {showCartBadge && (
          <div className="flex items-center gap-3">
            <Link
              href="/cart"
              aria-label="Open shopping cart"
              className="relative inline-flex items-center gap-2.5 rounded-xl bg-light-primary hover:bg-light-primary-container text-white px-4 py-2.5 font-label font-semibold text-sm transition-all duration-150 shadow-sm hover:shadow-md active:scale-[0.98]"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                {isLoaded && totalItemsCount > 0 && (
                  <span
                    className="absolute -top-2 -right-2.5 inline-flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-white text-espresso font-mono text-[10px] font-bold"
                    id="header-cart-count"
                  >
                    {totalItemsCount}
                  </span>
                )}
              </div>
              <span className="hidden sm:inline">Order Tray</span>
              {isLoaded && totalItemsCount > 0 && (
                <span className="pl-1.5 border-l border-white/30 font-mono text-xs tabular-nums text-white">
                  {formatNaira(subtotal)}
                </span>
              )}
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
