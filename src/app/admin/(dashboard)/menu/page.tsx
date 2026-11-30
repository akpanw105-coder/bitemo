"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { resolveMealImageUrl } from "@/lib/utils";
import {
  CalendarDays,
  RefreshCw,
  Plus,
  CheckCircle,
  XCircle,
  Save,
  Trash2,
  AlertCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface Meal {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category_name?: string;
  is_available: boolean;
  available_quantity: number;
}

interface DailyMenuItem {
  id: string;
  menu_date: string;
  meal_id: string;
  is_available: boolean;
  available_quantity: number;
  meal?: Meal;
}

export default function DailyMenuManagementPage() {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [dailyMenu, setDailyMenu] = useState<DailyMenuItem[]>([]);
  const [allMeals, setAllMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Add meal dropdown state
  const [selectedMealToAdd, setSelectedMealToAdd] = useState<string>("");
  const [addQuantity, setAddQuantity] = useState<number>(10);
  const [adding, setAdding] = useState(false);

  const [todayStr, setTodayStr] = useState<string>("");

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setSelectedDate(today);
    setTodayStr(today);
  }, []);

  const fetchData = async () => {
    if (!selectedDate) return;
    setLoading(true);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();

      // Fetch all meals for reference
      const { data: mealsData, error: mealsError } = await supabase
        .from("bitemo_meals")
        .select("*")
        .order("name", { ascending: true });

      if (mealsError) throw mealsError;
      setAllMeals((mealsData || []) as Meal[]);

      // Fetch daily menu for selectedDate
      const { data: menuData, error: menuError } = await supabase
        .from("bitemo_daily_menus")
        .select("*, meal:bitemo_meals(*)")
        .eq("menu_date", selectedDate);

      if (menuError) throw menuError;
      setDailyMenu((menuData || []) as DailyMenuItem[]);
    } catch (err: any) {
      console.error("Error fetching daily menu:", err);
      setMessage({ type: "error", text: err.message || "Failed to load menu." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedDate]);

  const handleDateChange = (daysDelta: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + daysDelta);
    setSelectedDate(current.toISOString().split("T")[0]);
  };

  const handleAddMealToDaily = async () => {
    if (!selectedMealToAdd) return;
    setAdding(true);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();

      // Check if already in today's menu
      const existing = dailyMenu.find((item) => item.meal_id === selectedMealToAdd);
      if (existing) {
        setMessage({ type: "error", text: "This meal is already on the daily menu for this date." });
        return;
      }

      const { data, error } = await supabase
        .from("bitemo_daily_menus")
        .insert({
          menu_date: selectedDate,
          meal_id: selectedMealToAdd,
          is_available: true,
          available_quantity: addQuantity >= 0 ? addQuantity : 0,
        })
        .select("*, meal:bitemo_meals(*)")
        .single();

      if (error) throw error;

      setDailyMenu((prev) => [...prev, data as DailyMenuItem]);
      setSelectedMealToAdd("");
      setMessage({ type: "success", text: "Meal added to daily menu board." });
    } catch (err: any) {
      console.error("Error adding meal to daily menu:", err);
      setMessage({ type: "error", text: err.message || "Failed to add meal." });
    } finally {
      setAdding(false);
    }
  };

  const handleUpdateItem = async (item: DailyMenuItem) => {
    setSavingId(item.id);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("bitemo_daily_menus")
        .update({
          is_available: item.is_available,
          available_quantity: item.available_quantity,
          updated_at: new Date().toISOString(),
        })
        .eq("id", item.id);

      if (error) throw error;
      setMessage({ type: "success", text: "Updated portion and availability." });
    } catch (err: any) {
      console.error("Error updating daily item:", err);
      setMessage({ type: "error", text: err.message || "Update failed." });
    } finally {
      setSavingId(null);
    }
  };

  const handleToggleAvailable = (item: DailyMenuItem) => {
    const updated = { ...item, is_available: !item.is_available };
    setDailyMenu((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
    handleUpdateItem(updated);
  };

  const handleQuantityChange = (itemId: string, newQty: number) => {
    setDailyMenu((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, available_quantity: newQty } : i))
    );
  };

  const handleRemoveItem = async (itemId: string) => {
    if (!confirm("Remove this meal from this date's daily menu?")) return;
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("bitemo_daily_menus")
        .delete()
        .eq("id", itemId);

      if (error) throw error;
      setDailyMenu((prev) => prev.filter((i) => i.id !== itemId));
      setMessage({ type: "success", text: "Meal removed from date schedule." });
    } catch (err: any) {
      alert("Failed to remove item: " + err.message);
    }
  };

  // Populate from existing meals catalogue if empty
  const handlePopulateAllMeals = async () => {
    if (allMeals.length === 0) return;
    setAdding(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const inserts = allMeals.map((m) => ({
        menu_date: selectedDate,
        meal_id: m.id,
        is_available: m.is_available,
        available_quantity: m.available_quantity ?? 10,
      }));

      const { error } = await supabase
        .from("bitemo_daily_menus")
        .upsert(inserts, { onConflict: "menu_date,meal_id" });

      if (error) throw error;
      await fetchData();
      setMessage({ type: "success", text: "Populated daily menu with all catalog meals." });
    } catch (err: any) {
      alert("Failed to populate: " + err.message);
    } finally {
      setAdding(false);
    }
  };

  const isToday = selectedDate !== "" && selectedDate === todayStr;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E120D]">
            Daily Menu Management
          </h1>
          <p className="text-sm text-[#7D6B61] mt-1">
            Control which meals are active on the customer front, update portion counts, or mark sold out.
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-[#E6DCD2] bg-white text-[#1E120D] hover:bg-[#F3ECE4] transition-colors disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Date Navigation & Controls */}
      <div className="bg-white rounded-xl border border-[#E6DCD2] p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => handleDateChange(-1)}
            className="p-2 rounded-lg border border-[#E6DCD2] hover:bg-[#FAF6F0] text-[#1E120D]"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-[#E85D04]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 text-sm font-semibold rounded-lg border border-[#E6DCD2] bg-[#FAF6F0] text-[#1E120D] focus:outline-none focus:border-[#E85D04]"
            />
            {isToday && (
              <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                Today
              </span>
            )}
          </div>

          <button
            onClick={() => handleDateChange(1)}
            className="p-2 rounded-lg border border-[#E6DCD2] hover:bg-[#FAF6F0] text-[#1E120D]"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Quick actions for empty board */}
        {dailyMenu.length === 0 && (
          <button
            onClick={handlePopulateAllMeals}
            disabled={adding || allMeals.length === 0}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#2A1810] text-[#FFF8F0] hover:bg-[#1E120D] transition-colors disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            Populate From Master Catalog ({allMeals.length} Meals)
          </button>
        )}
      </div>

      {/* Feedback Alert */}
      {message && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between text-sm ${
            message.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === "success" ? (
              <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            )}
            <span>{message.text}</span>
          </div>
          <button
            onClick={() => setMessage(null)}
            className="text-xs font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Add Single Meal Form */}
      <div className="bg-white rounded-xl border border-[#E6DCD2] p-4 shadow-sm flex flex-col md:flex-row items-center gap-4">
        <span className="text-xs font-bold text-[#1E120D] uppercase tracking-wider shrink-0">
          Add Meal to {selectedDate}:
        </span>
        <select
          value={selectedMealToAdd}
          onChange={(e) => setSelectedMealToAdd(e.target.value)}
          className="flex-1 px-3 py-2 text-sm rounded-lg border border-[#E6DCD2] bg-[#FAF6F0] focus:outline-none focus:border-[#E85D04]"
        >
          <option value="">-- Choose meal from catalog --</option>
          {allMeals.map((meal) => (
            <option key={meal.id} value={meal.id}>
              {meal.name} (₦{meal.price.toLocaleString()})
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs text-[#7D6B61]">Portions:</label>
          <input
            type="number"
            min={0}
            value={addQuantity}
            onChange={(e) => setAddQuantity(Number(e.target.value))}
            className="w-20 px-3 py-2 text-sm rounded-lg border border-[#E6DCD2] text-center"
          />
        </div>
        <button
          onClick={handleAddMealToDaily}
          disabled={adding || !selectedMealToAdd}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#E85D04] text-white hover:bg-[#D45300] transition-colors disabled:opacity-50 shrink-0"
        >
          <Plus className="w-4 h-4" />
          {adding ? "Adding..." : "Add to Date"}
        </button>
      </div>

      {/* Daily Menu Table */}
      <div className="bg-white rounded-xl border border-[#E6DCD2] shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-[#7D6B61] flex flex-col items-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-[#E85D04]" />
            <span>Loading daily menu schedule...</span>
          </div>
        ) : dailyMenu.length === 0 ? (
          <div className="p-16 text-center text-[#7D6B61]">
            <CalendarDays className="w-10 h-10 text-[#C4B5A5] mx-auto mb-3" />
            <p className="font-semibold text-base text-[#1E120D]">
              No custom menu set for {selectedDate}
            </p>
            <p className="text-xs mt-1 max-w-md mx-auto">
              When no daily schedule is configured, the customer site automatically displays all available meals from the master food catalog. You can add specific items or click &quot;Populate From Master Catalog&quot; above to lock in portions for this day.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6F0] text-xs uppercase font-semibold text-[#7D6B61] border-b border-[#E6DCD2]">
                <tr>
                  <th className="py-3 px-4">Scheduled Meal</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Daily Portions</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DCD2]">
                {dailyMenu.map((item) => {
                  const meal = item.meal || allMeals.find((m) => m.id === item.meal_id);
                  if (!meal) return null;

                  return (
                    <tr key={item.id} className="hover:bg-[#FAF6F0]/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-[#FAF6F0] shrink-0 border border-[#E6DCD2]">
                            <Image
                              src={resolveMealImageUrl(meal.id, meal.image_url)}
                              alt={meal.name}
                              fill
                              className="object-cover"
                              sizes="48px"
                            />
                          </div>
                          <div>
                            <div className="font-semibold text-[#1E120D] text-sm">
                              {meal.name}
                            </div>
                            <div className="text-xs text-[#7D6B61] mt-0.5">
                              {meal.category_name || meal.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-[#1E120D]">
                        ₦{meal.price.toLocaleString()}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={0}
                            value={item.available_quantity ?? 0}
                            onChange={(e) =>
                              handleQuantityChange(item.id, Number(e.target.value))
                            }
                            className="w-20 px-2.5 py-1 text-sm rounded border border-[#E6DCD2] font-mono text-center focus:outline-none focus:border-[#E85D04]"
                          />
                          <span className="text-xs text-[#7D6B61]">plates left</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleAvailable(item)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                            item.is_available && (item.available_quantity ?? 0) > 0
                              ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                              : "bg-rose-100 text-rose-800 hover:bg-rose-200"
                          }`}
                        >
                          {item.is_available && (item.available_quantity ?? 0) > 0 ? (
                            <>
                              <CheckCircle className="w-3.5 h-3.5" />
                              Active Today
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              Sold Out
                            </>
                          )}
                        </button>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleUpdateItem(item)}
                            disabled={savingId === item.id}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E6DCD2] bg-[#FAF6F0] hover:bg-[#E6DCD2] text-[#1E120D] transition-colors disabled:opacity-50"
                            title="Save Portions"
                          >
                            <Save className={`w-3.5 h-3.5 ${savingId === item.id ? "animate-spin" : ""}`} />
                            Save
                          </button>
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="p-1.5 rounded-lg text-[#52443C] hover:bg-rose-50 hover:text-rose-600 transition-colors"
                            title="Remove from date"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
