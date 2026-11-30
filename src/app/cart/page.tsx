"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Header } from "@/components/Header";
import { useCart } from "@/context/CartContext";
import { formatNaira, resolveMealImageUrl } from "@/lib/utils";
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Sparkles,
} from "lucide-react";

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    totalItemsCount,
    subtotal,
    deliveryFee,
    totalAmount,
    isLoaded,
  } = useCart();

  if (!isLoaded) {
    return (
      <div className="min-h-screen flex flex-col bg-[#FDF9F4]">
        <Header showCartBadge={false} />
        <div className="flex-1 p-12 flex justify-center items-center">
          <div className="h-10 w-10 rounded-full border-3 border-light-primary border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  const isEmpty = items.length === 0;

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF9F4]">
      {/* Brand Navigation */}
      <Header showCartBadge={true} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {/* Navigation Breadcrumb & Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7E1D8]">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-espresso hover:text-light-primary transition-colors font-label"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Menu</span>
            </Link>
            <span className="text-[#8C7168]">•</span>
            <h1 className="font-headline text-2xl sm:text-3xl font-bold text-espresso">
              Your Order Tray
            </h1>
          </div>

          {!isEmpty && (
            <p className="font-body text-xs sm:text-sm text-light-on-surface-variant">
              <span id="item-count-label" className="font-bold text-espresso">
                {totalItemsCount} {totalItemsCount === 1 ? "dish" : "dishes"}
              </span>{" "}
              selected for prompt Lagos dispatch
            </p>
          )}
        </div>

        {!isEmpty ? (
          /* Populated Responsive Cart Layout: 2 Columns on Desktop */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7/12: Items List */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <section aria-label="Selected meals" className="flex flex-col gap-4" id="cart-items-list">
                {items.map(({ meal, quantity }) => {
                  const itemSubtotal = meal.price * quantity;
                  const canIncrease = quantity < meal.available_quantity;

                  return (
                    <article
                      key={meal.id}
                      className="cart-row rounded-2xl border border-[#E7E1D8] bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs hover:shadow-xs transition-shadow"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-xl overflow-hidden bg-light-surface-container">
                          <Image
                            src={resolveMealImageUrl(meal.id, meal.image_url)}
                            alt={meal.name}
                            fill
                            sizes="96px"
                            className="object-cover"
                          />
                        </div>

                        <div className="flex flex-col gap-1 min-w-0">
                          <h2 className="font-headline text-base sm:text-lg font-bold text-espresso truncate">
                            {meal.name}
                          </h2>
                          <span className="font-mono text-sm font-semibold text-light-primary">
                            {formatNaira(meal.price)}
                          </span>
                        </div>
                      </div>

                      {/* Right Stepper & Subtotal */}
                      <div className="flex items-center justify-between sm:justify-end gap-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#F2ECE6]">
                        {/* Stepper */}
                        <div className="inline-flex items-center gap-2 rounded-xl border border-[#E7E1D8] bg-[#F7F3EE] p-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(meal.id, quantity - 1)}
                            aria-label="Decrease quantity"
                            className="h-7 w-7 rounded-lg bg-white text-espresso border border-[#E7E1D8] flex items-center justify-center hover:bg-light-primary hover:text-white transition-colors shadow-2xs"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="qty-val w-6 text-center font-mono text-xs font-bold tabular-nums text-espresso">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(meal.id, quantity + 1)}
                            disabled={!canIncrease}
                            aria-label="Increase quantity"
                            className={`h-7 w-7 rounded-lg flex items-center justify-center transition-colors shadow-2xs ${
                              canIncrease
                                ? "bg-white text-espresso border border-[#E7E1D8] hover:bg-light-primary hover:text-white"
                                : "bg-stone-200 text-stone-400 cursor-not-allowed"
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        {/* Item Total */}
                        <span className="row-subtotal font-mono text-base font-bold tabular-nums text-espresso min-w-[75px] text-right">
                          {formatNaira(itemSubtotal)}
                        </span>

                        {/* Remove Button */}
                        <button
                          type="button"
                          onClick={() => removeFromCart(meal.id)}
                          aria-label={`Remove ${meal.name}`}
                          className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#8C7168] hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>

              <Link
                href="/"
                className="self-start inline-flex items-center gap-2 font-label text-sm font-semibold text-light-primary hover:underline pt-2"
              >
                <span>+ Add more dishes to your feast</span>
              </Link>
            </div>

            {/* Right 5/12: Order Summary Card */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-4">
              <section
                aria-label="Order summary breakdown"
                className="rounded-2xl border border-[#E7E1D8] bg-white p-6 flex flex-col gap-4 shadow-sm"
              >
                <h2 className="font-headline text-lg font-bold text-espresso pb-3 border-b border-[#F2ECE6]">
                  Order Summary
                </h2>

                <div className="flex flex-col gap-2.5 text-sm font-body">
                  <div className="flex items-center justify-between text-[#504440]">
                    <span>Items Subtotal</span>
                    <span id="cart-subtotal" className="font-mono tabular-nums text-espresso font-semibold">
                      {formatNaira(subtotal)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[#504440]">
                    <span className="flex items-center gap-1.5">
                      <span>Lagos Express Delivery</span>
                    </span>
                    <span className="font-mono tabular-nums text-espresso font-semibold">
                      {formatNaira(deliveryFee)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[#8C7168] pt-1">
                    <span>Packaging & Insulation</span>
                    <span className="text-emerald-700 font-semibold">Complimentary</span>
                  </div>
                </div>

                <div className="border-t border-[#E7E1D8] pt-4 flex items-baseline justify-between">
                  <div className="flex flex-col">
                    <span className="font-headline text-lg font-bold text-espresso">
                      Total Due
                    </span>
                    <span className="text-[11px] text-[#8C7168]">Includes taxes & delivery</span>
                  </div>
                  <span
                    id="cart-total"
                    className="font-mono text-2xl font-bold tabular-nums text-light-primary"
                  >
                    {formatNaira(totalAmount)}
                  </span>
                </div>

                {/* Checkout CTA Button */}
                <Link
                  href="/checkout"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-light-primary hover:bg-light-primary-container px-6 py-4 text-white font-label text-base font-bold shadow-md transition-all active:scale-[0.99]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </Link>

                {/* Guarantee Banner */}
                <div className="mt-2 p-3 rounded-xl bg-[#F7F3EE] border border-[#E7E1D8] flex items-center gap-2.5 text-xs text-[#504440]">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Piping-hot delivery guaranteed with tamper-evident seal.</span>
                </div>
              </section>
            </div>
          </div>
        ) : (
          /* Empty Cart State */
          <section
            id="empty-cart"
            aria-label="Empty cart"
            className="flex flex-col items-center justify-center text-center py-20 px-6 rounded-3xl border border-[#E7E1D8] bg-white gap-4 max-w-lg mx-auto shadow-xs my-8"
          >
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-[#F7F3EE] text-espresso">
              <ShoppingBag className="w-10 h-10 text-light-primary" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-2xl font-bold text-espresso">
                Your order tray is empty
              </h2>
              <p className="font-body text-sm text-[#78716C] leading-relaxed max-w-sm">
                Fresh Jollof, Suya, and Egusi are hot in the kitchen. Pick your favorite dishes to start an order.
              </p>
            </div>
            <Link
              href="/"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-light-primary px-8 py-3.5 text-white font-label text-sm font-bold shadow-sm hover:bg-light-primary-container transition-all"
            >
              <span>Explore Today&#39;s Menu</span>
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
