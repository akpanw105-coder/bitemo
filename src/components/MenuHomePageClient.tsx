"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Header } from "@/components/Header";
import { MealCard } from "@/components/MealCard";
import { StickyCartBar } from "@/components/StickyCartBar";
import { Meal } from "@/types/database";
import { getTodayMeals } from "@/lib/supabase/api";
import {
  Search,
  UtensilsCrossed,
  Sparkles,
  Flame,
  Clock,
  ShieldCheck,
  CheckCircle2,
  SlidersHorizontal,
} from "lucide-react";

type CategoryFilter = "all" | "rice" | "grills" | "soups" | "sides";

const CATEGORIES: { id: CategoryFilter; label: string; countSuffix?: string }[] = [
  { id: "all", label: "All Dishes" },
  { id: "rice", label: "Rice & Swallows" },
  { id: "grills", label: "Grills & Suya" },
  { id: "soups", label: "Rich Soups" },
  { id: "sides", label: "Sides & Drinks" },
];

interface MenuHomePageClientProps {
  initialDateIso?: string;
  initialDateStr?: string;
}

export default function MenuHomePageClient({
  initialDateIso,
  initialDateStr = "Today",
}: MenuHomePageClientProps) {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("all");
  const [todayDateStr, setTodayDateStr] = useState<string>(initialDateStr);

  useEffect(() => {
    const now = new Date();
    const clientDateIso = now.toISOString().split("T")[0];
    const clientDateStr = now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });

    setTodayDateStr(clientDateStr);

    async function loadMeals() {
      try {
        const dateToQuery = initialDateIso || clientDateIso;
        const data = await getTodayMeals(dateToQuery);
        setMeals(data);
      } catch (err) {
        console.error("Error loading meals:", err);
      } finally {
        setLoading(false);
      }
    }
    loadMeals();
  }, [initialDateIso]);

  const filteredMeals = useMemo(() => {
    return meals.filter((meal) => {
      const matchesCategory =
        selectedCategory === "all" || meal.category === selectedCategory;
      const matchesSearch =
        searchQuery.trim() === "" ||
        meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        meal.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [meals, selectedCategory, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: meals.length };
    meals.forEach((m) => {
      counts[m.category] = (counts[m.category] || 0) + 1;
    });
    return counts;
  }, [meals]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDF9F4]">
      {/* Full-width Desktop Sticky Brand Navigation */}
      <Header />

      <main id="top" className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-32 flex flex-col gap-8">
        {/* Direct-to-Menu Editorial Banner */}
        <section
          aria-label="Today's menu overview"
          className="rounded-3xl bg-linear-to-r from-[#2C1810] to-[#42261B] text-white p-6 sm:p-8 lg:p-10 shadow-sm relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          {/* Subtle Ambient Glow */}
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-light-primary/20 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-label text-xs font-semibold text-[#FED8CA] tracking-wide">
                <Flame className="w-3.5 h-3.5 text-light-primary" />
                <span>Wood-Fire Kitchen Active</span>
              </span>
              <span className="font-label text-xs text-white/70">
                {todayDateStr} • Lagos Dispatch
              </span>
            </div>

            <h1 className="font-headline text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white leading-tight">
              What are you eating today?
            </h1>
            <p className="font-body text-sm sm:text-base text-white/80 max-w-xl">
              Authentic Nigerian delicacies, slow-cooked daily with fresh local ingredients. Order directly for hot, doorstep delivery.
            </p>
          </div>

          {/* Quick Metrics Badge for Desktop */}
          <div className="relative z-10 shrink-0 grid grid-cols-2 gap-3 self-start md:self-auto">
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/10 flex flex-col">
              <span className="font-mono text-xl sm:text-2xl font-bold text-white">
                {meals.filter((m) => m.is_available && m.available_quantity > 0).length}
              </span>
              <span className="font-label text-xs text-[#FED8CA]">Dishes Available</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-white/10 flex flex-col">
              <span className="font-mono text-xl sm:text-2xl font-bold text-white">
                30<span className="text-sm font-normal">m</span>
              </span>
              <span className="font-label text-xs text-[#FED8CA]">Avg. Prep Time</span>
            </div>
          </div>
        </section>

        {/* Search & Category Filter Navigation Bar */}
        <section
          aria-label="Filter dishes"
          className="sticky top-20 z-30 bg-[#FDF9F4]/95 backdrop-blur-md py-3 -my-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E7E1D8]"
        >
          {/* Category Filter Chips Bar */}
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none"
            role="tablist"
            aria-label="Dish categories"
          >
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const count = categoryCounts[cat.id] || 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  aria-pressed={isSelected}
                  className={`category-chip shrink-0 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold font-label transition-all duration-150 ${
                    isSelected
                      ? "bg-espresso text-white shadow-sm"
                      : "border border-[#E7E1D8] bg-white text-espresso hover:bg-[#F7F3EE]"
                  }`}
                >
                  <span>{cat.label}</span>
                  {!loading && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                        isSelected ? "bg-white/20 text-white" : "bg-[#F2ECE6] text-[#78716C]"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Responsive Search Input */}
          <div className="w-full sm:w-72 lg:w-80 shrink-0">
            <label className="relative flex items-center">
              <span className="sr-only">Search dishes</span>
              <Search
                className="w-4 h-4 absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="meal-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search jollof, suya, egusi..."
                className="w-full rounded-full border border-[#E7E1D8] bg-white pl-9 pr-4 py-2 font-body text-xs sm:text-sm text-espresso placeholder:text-[#8C7168] focus:border-light-primary focus:bg-white focus:ring-1 focus:ring-light-primary focus:outline-none transition-colors shadow-2xs"
              />
            </label>
          </div>
        </section>

        {/* Responsive Multi-Column Food Catalog Grid */}
        {loading ? (
          /* High-Fidelity Skeletons */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 items-stretch py-4">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#E7E1D8] bg-white p-4 flex flex-col gap-4 animate-pulse shadow-xs"
              >
                <div className="aspect-[4/3] bg-[#F2ECE6] rounded-xl" />
                <div className="h-6 bg-[#F2ECE6] rounded w-3/4" />
                <div className="h-4 bg-[#F2ECE6] rounded w-full" />
                <div className="h-10 bg-[#F2ECE6] rounded-xl mt-4" />
              </div>
            ))}
          </div>
        ) : filteredMeals.length > 0 ? (
          <section
            aria-label="Available dishes"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6 items-stretch"
            id="menu-grid"
          >
            {filteredMeals.map((meal, index) => (
              <MealCard key={meal.id} meal={meal} priority={index < 3} />
            ))}
          </section>
        ) : (
          /* Empty Search / Filter State */
          <div
            id="no-results"
            className="rounded-3xl border border-[#E7E1D8] bg-white p-12 text-center flex flex-col items-center gap-3 my-8 max-w-lg mx-auto shadow-xs"
          >
            <div className="w-16 h-16 rounded-2xl bg-[#F7F3EE] flex items-center justify-center text-espresso">
              <UtensilsCrossed className="w-8 h-8 text-[#8C7168]" aria-hidden="true" />
            </div>
            <h2 className="font-headline text-xl font-bold text-espresso">
              No matching dishes found
            </h2>
            <p className="font-body text-sm text-[#78716C]">
              We couldn&#39;t find any dishes matching &#34;{searchQuery}&#34;. Try exploring all categories.
            </p>
            {(searchQuery || selectedCategory !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-espresso text-white px-5 py-2.5 font-label text-xs font-semibold hover:bg-[#3C2217] transition-colors"
              >
                <span>Reset Filters</span>
              </button>
            )}
          </div>
        )}
      </main>

      {/* Persistent Floating / Docked Bottom Cart Summary */}
      <StickyCartBar />
    </div>
  );
}
