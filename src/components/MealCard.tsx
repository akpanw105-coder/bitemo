"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Meal } from "@/types/database";
import { formatNaira, resolveMealImageUrl } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import { ShoppingBag, Check, Plus, Minus, AlertCircle, Sparkles } from "lucide-react";

interface MealCardProps {
  meal: Meal;
  priority?: boolean;
}

export function MealCard({ meal, priority = false }: MealCardProps) {
  const { addToCart, updateQuantity, items } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);

  const existingInCart = items.find((i) => i.meal.id === meal.id);
  const qtyInCart = existingInCart ? existingInCart.quantity : 0;
  const isSoldOut = !meal.is_available || meal.available_quantity <= 0;
  const isMaxedOut = qtyInCart >= meal.available_quantity;

  const handleAdd = () => {
    setFeedbackError(null);
    const result = addToCart(meal, 1);
    if (result.success) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1200);
    } else if (result.message) {
      setFeedbackError(result.message);
      setTimeout(() => setFeedbackError(null), 2500);
    }
  };

  const handleIncrement = () => {
    if (isMaxedOut) {
      setFeedbackError(`Only ${meal.available_quantity} available today.`);
      setTimeout(() => setFeedbackError(null), 2500);
      return;
    }
    const result = updateQuantity(meal.id, qtyInCart + 1);
    if (!result.success && result.message) {
      setFeedbackError(result.message);
      setTimeout(() => setFeedbackError(null), 2500);
    }
  };

  const handleDecrement = () => {
    updateQuantity(meal.id, qtyInCart - 1);
  };

  return (
    <article className="meal-card group h-full rounded-2xl border border-[#E7E1D8] bg-white overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition-all duration-200">
      <div>
        {/* Media Frame */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-light-surface-container">
          <Image
            src={resolveMealImageUrl(meal.id, meal.image_url)}
            alt={meal.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            priority={priority}
            loading={priority ? undefined : "lazy"}
            className={`object-cover transition-transform duration-500 group-hover:scale-105 ${
              isSoldOut ? "grayscale opacity-75" : ""
            }`}
          />

          {/* Availability Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pointer-events-none">
            {isSoldOut ? (
              <span className="rounded-full bg-light-error px-3 py-1 font-label text-xs font-semibold text-white shadow-sm">
                Sold Out
              </span>
            ) : meal.available_quantity <= 4 ? (
              <span className="rounded-full bg-warning-container px-2.5 py-1 font-label text-xs font-semibold text-on-warning-container shadow-sm border border-warning/20">
                Only {meal.available_quantity} left
              </span>
            ) : (
              <span className="rounded-full bg-white/95 backdrop-blur-xs px-2.5 py-1 font-label text-xs font-semibold text-success shadow-sm border border-emerald-200">
                {meal.available_quantity} plates left
              </span>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 flex flex-col gap-2">
          <header className="flex items-start justify-between gap-2">
            <h2 className="font-headline text-lg sm:text-xl font-semibold text-espresso leading-snug">
              {meal.name}
            </h2>
          </header>

          <p className="font-body text-xs sm:text-sm text-light-on-surface-variant line-clamp-2 leading-relaxed">
            {meal.description}
          </p>
        </div>
      </div>

      {/* Footer Strip with Price & Stepper Button */}
      <div className="p-4 sm:p-5 pt-0 border-t border-transparent mt-2">
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#F2ECE6]">
          <div className="flex flex-col">
            <span className="font-label text-[10px] tracking-wider uppercase text-light-on-surface-variant font-semibold">
              Price
            </span>
            <span
              className={`font-mono text-base sm:text-lg font-bold tabular-nums ${
                isSoldOut ? "text-light-outline line-through" : "text-espresso"
              }`}
            >
              {formatNaira(meal.price)}
            </span>
          </div>

          {/* Action Button or Quantity Stepper */}
          <div className="flex items-center">
            {isSoldOut ? (
              <button
                type="button"
                disabled
                className="rounded-xl bg-[#E6E2DD] px-3.5 py-2 font-label text-xs font-semibold text-[#8C7168] cursor-not-allowed"
              >
                Sold Out
              </button>
            ) : qtyInCart > 0 ? (
              /* Interactive Stepper inside card */
              <div className="inline-flex items-center gap-2 rounded-xl bg-[#F7F3EE] border border-[#E7E1D8] p-1">
                <button
                  type="button"
                  onClick={handleDecrement}
                  aria-label={`Decrease ${meal.name} quantity`}
                  className="h-7 w-7 rounded-lg bg-white flex items-center justify-center text-espresso hover:bg-light-primary hover:text-white transition-colors shadow-2xs"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="font-mono text-xs font-bold text-espresso px-1 tabular-nums">
                  {qtyInCart}
                </span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={isMaxedOut}
                  aria-label={`Increase ${meal.name} quantity`}
                  className={`h-7 w-7 rounded-lg flex items-center justify-center transition-colors shadow-2xs ${
                    isMaxedOut
                      ? "bg-stone-200 text-stone-400 cursor-not-allowed"
                      : "bg-light-primary text-white hover:bg-light-primary-container"
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              /* Add to Cart button */
              <button
                type="button"
                onClick={handleAdd}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-label text-xs sm:text-sm font-semibold transition-all duration-150 active:scale-[0.98] ${
                  justAdded
                    ? "bg-success text-white shadow-xs"
                    : "bg-light-primary hover:bg-light-primary-container text-white shadow-xs hover:shadow-md"
                }`}
              >
                {justAdded ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Add to Order</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Feedback message banner if stock limit exceeded */}
        {feedbackError && (
          <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-warning-container/80 p-2 text-on-warning-container text-xs">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{feedbackError}</span>
          </div>
        )}
      </div>
    </article>
  );
}
