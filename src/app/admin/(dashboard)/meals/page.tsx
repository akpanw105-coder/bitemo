"use client";

import React, { useEffect, useState, useRef } from "react";
import Image from "next/image";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { resolveMealImageUrl } from "@/lib/utils";
import {
  UtensilsCrossed,
  Plus,
  Pencil,
  Trash2,
  Upload,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  X,
  AlertCircle,
  Clock,
  Layers,
} from "lucide-react";

interface Meal {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: "rice" | "grills" | "soups" | "sides";
  category_name?: string;
  prep_time_minutes?: number;
  is_available: boolean;
  available_quantity: number;
  created_at?: string;
}

const CATEGORIES = [
  { id: "rice", label: "Rice & Swallows" },
  { id: "grills", label: "Grills & Suya" },
  { id: "soups", label: "Soups" },
  { id: "sides", label: "Sides & Drinks" },
];

export default function FoodManagementPage() {
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form Fields
  const [name, setName] = useState("");
  const [id, setId] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState<number | string>("");
  const [category, setCategory] = useState<"rice" | "grills" | "soups" | "sides">("rice");
  const [prepTime, setPrepTime] = useState<number | string>(20);
  const [stockQty, setStockQty] = useState<number | string>(10);
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageUrl, setImageUrl] = useState("");

  // Delete confirmation
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMeals = async () => {
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("bitemo_meals")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) throw error;
      setMeals((data || []) as Meal[]);
    } catch (err) {
      console.error("Error fetching meals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeals();
  }, []);

  const openCreateModal = () => {
    setEditingMeal(null);
    setId("");
    setName("");
    setDescription("");
    setPrice("");
    setCategory("rice");
    setPrepTime(20);
    setStockQty(10);
    setIsAvailable(true);
    setImageUrl("");
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (meal: Meal) => {
    setEditingMeal(meal);
    setId(meal.id);
    setName(meal.name);
    setDescription(meal.description);
    setPrice(meal.price);
    setCategory(meal.category);
    setPrepTime(meal.prep_time_minutes || 20);
    setStockQty(meal.available_quantity ?? 0);
    setIsAvailable(meal.is_available);
    setImageUrl(meal.image_url);
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type and size (max 5MB)
    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image must be under 5MB.");
      return;
    }

    setUploadingImage(true);
    setFormError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `meals/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("bitemo-meal-images")
        .upload(filePath, file, { cacheControl: "3600", upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("bitemo-meal-images")
        .getPublicUrl(filePath);

      setImageUrl(publicUrlData.publicUrl);
    } catch (err: any) {
      console.error("Image upload failed:", err);
      setFormError(err.message || "Failed to upload image. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const priceNum = Number(price);
    const prepNum = Number(prepTime);
    const stockNum = Number(stockQty);

    if (!name.trim()) {
      setFormError("Meal name is required.");
      return;
    }
    if (isNaN(priceNum) || priceNum <= 0) {
      setFormError("Please provide a valid price in Naira.");
      return;
    }
    if (!imageUrl.trim()) {
      setFormError("Please provide or upload a food image.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const categoryLabel = CATEGORIES.find((c) => c.id === category)?.label || "Other";

      const slugId = editingMeal
        ? editingMeal.id
        : (id.trim() || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""));

      const mealPayload = {
        id: slugId,
        name: name.trim(),
        description: description.trim(),
        price: priceNum,
        image_url: imageUrl.trim(),
        category,
        category_name: categoryLabel,
        prep_time_minutes: prepNum || 20,
        is_available: isAvailable,
        available_quantity: stockNum >= 0 ? stockNum : 0,
        updated_at: new Date().toISOString(),
      };

      if (editingMeal) {
        const { error } = await supabase
          .from("bitemo_meals")
          .update(mealPayload)
          .eq("id", editingMeal.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("bitemo_meals")
          .insert(mealPayload);

        if (error) throw error;
      }

      setIsModalOpen(false);
      await fetchMeals();
    } catch (err: any) {
      console.error("Error saving meal:", err);
      setFormError(err.message || "Failed to save meal. Check duplicate IDs or permissions.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteMeal = async (mealId: string) => {
    setDeleting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("bitemo_meals")
        .delete()
        .eq("id", mealId);

      if (error) throw error;
      setDeletingId(null);
      await fetchMeals();
    } catch (err: any) {
      alert("Failed to delete meal: " + (err.message || "Unknown error"));
    } finally {
      setDeleting(false);
    }
  };

  const toggleAvailability = async (meal: Meal) => {
    try {
      const supabase = createSupabaseBrowserClient();
      const newStatus = !meal.is_available;
      const { error } = await supabase
        .from("bitemo_meals")
        .update({ is_available: newStatus, updated_at: new Date().toISOString() })
        .eq("id", meal.id);

      if (error) throw error;
      setMeals((prev) =>
        prev.map((m) => (m.id === meal.id ? { ...m, is_available: newStatus } : m))
      );
    } catch (err: any) {
      alert("Failed to toggle availability: " + err.message);
    }
  };

  const filteredMeals = meals.filter((meal) => {
    const matchesSearch =
      meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      meal.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      meal.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || meal.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E120D]">
            Food Management
          </h1>
          <p className="text-sm text-[#7D6B61] mt-1">
            Create, edit prices, upload images, and manage stock quantities.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchMeals}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-[#E6DCD2] bg-white text-[#1E120D] hover:bg-[#F3ECE4] transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-[#E85D04] text-white hover:bg-[#D45300] transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add New Meal
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-xl border border-[#E6DCD2] p-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#7D6B61] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search meals by name or keyword..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-[#E6DCD2] bg-[#FAF6F0] focus:bg-white focus:outline-none focus:border-[#E85D04] transition-colors"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0">
          <button
            onClick={() => setSelectedCategory("all")}
            className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors shrink-0 ${
              selectedCategory === "all"
                ? "bg-[#2A1810] text-[#FFF8F0]"
                : "bg-[#FAF6F0] text-[#7D6B61] hover:bg-[#E6DCD2]"
            }`}
          >
            All Items ({meals.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = meals.filter((m) => m.category === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors shrink-0 ${
                  selectedCategory === cat.id
                    ? "bg-[#2A1810] text-[#FFF8F0]"
                    : "bg-[#FAF6F0] text-[#7D6B61] hover:bg-[#E6DCD2]"
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Meals Table / Grid */}
      <div className="bg-white rounded-xl border border-[#E6DCD2] shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-[#7D6B61] flex flex-col items-center gap-3">
            <RefreshCw className="w-6 h-6 animate-spin text-[#E85D04]" />
            <span>Loading meal catalog...</span>
          </div>
        ) : filteredMeals.length === 0 ? (
          <div className="p-16 text-center text-[#7D6B61]">
            <UtensilsCrossed className="w-10 h-10 text-[#C4B5A5] mx-auto mb-3" />
            <p className="font-semibold text-base text-[#1E120D]">No meals found</p>
            <p className="text-xs mt-1">Try adjusting your search or category filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6F0] text-xs uppercase font-semibold text-[#7D6B61] border-b border-[#E6DCD2]">
                <tr>
                  <th className="py-3 px-4">Meal</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Prep Time</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DCD2]">
                {filteredMeals.map((meal) => (
                  <tr key={meal.id} className="hover:bg-[#FAF6F0]/40 transition-colors">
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
                          <div className="font-semibold text-[#1E120D] text-sm flex items-center gap-2">
                            {meal.name}
                            <span className="font-mono text-[10px] text-[#7D6B61] bg-[#FAF6F0] px-1.5 py-0.5 rounded border border-[#E6DCD2]">
                              {meal.id}
                            </span>
                          </div>
                          <p className="text-xs text-[#7D6B61] line-clamp-1 max-w-xs mt-0.5">
                            {meal.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-1 text-xs font-medium rounded-full bg-[#FAF6F0] text-[#52443C] border border-[#E6DCD2]">
                        {meal.category_name || meal.category}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#1E120D]">
                      ₦{meal.price.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#7D6B61]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {meal.prep_time_minutes || 20} mins
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block font-mono text-xs font-semibold px-2 py-0.5 rounded ${
                          (meal.available_quantity ?? 0) <= 3
                            ? "bg-rose-100 text-rose-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {meal.available_quantity ?? 0} left
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => toggleAvailability(meal)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                          meal.is_available
                            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                            : "bg-stone-200 text-stone-700 hover:bg-stone-300"
                        }`}
                      >
                        {meal.is_available ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            Available
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5" />
                            Unavailable
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(meal)}
                          className="p-1.5 rounded-lg text-[#52443C] hover:bg-[#FAF6F0] hover:text-[#E85D04] transition-colors"
                          title="Edit Meal"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingId(meal.id)}
                          className="p-1.5 rounded-lg text-[#52443C] hover:bg-rose-50 hover:text-rose-600 transition-colors"
                          title="Delete Meal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Meal Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full border border-[#E6DCD2] shadow-xl overflow-hidden my-8">
            <div className="bg-[#2A1810] px-6 py-4 flex items-center justify-between text-[#FFF8F0]">
              <h2 className="font-serif text-lg font-bold">
                {editingMeal ? "Edit Meal" : "Add New Meal"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-[#C4B5A5] hover:text-[#FFF8F0] hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMeal} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              {formError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Meal Name */}
              <div>
                <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                  Meal Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Party Jollof & Chicken"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
                />
              </div>

              {/* Meal ID / Slug (Only editable if creating) */}
              {!editingMeal && (
                <div>
                  <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                    Slug ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    placeholder="e.g. party-jollof-chicken (auto-generated if empty)"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04] font-mono text-xs"
                  />
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                  Description *
                </label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe ingredients, cooking style, accompaniments..."
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
                />
              </div>

              {/* Price & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                    Price in Naira (₦) *
                  </label>
                  <input
                    type="number"
                    required
                    min={100}
                    step={50}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="5500"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04] bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Prep Time & Stock */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                    Prep Time (Minutes)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    placeholder="20"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                    Available Stock Quantity
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={stockQty}
                    onChange={(e) => setStockQty(e.target.value)}
                    placeholder="10"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
                  />
                </div>
              </div>

              {/* Image Upload / URL */}
              <div>
                <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                  Food Image * (Upload or direct URL)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://... or upload image"
                    className="flex-1 px-3.5 py-2 text-xs rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
                  />
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#E6DCD2] bg-[#FAF6F0] hover:bg-[#E6DCD2] transition-colors disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingImage ? "Uploading..." : "Upload File"}
                  </button>
                </div>

                {imageUrl && (
                  <div className="mt-2 relative w-20 h-20 rounded-lg overflow-hidden border border-[#E6DCD2]">
                    <Image
                      src={resolveMealImageUrl(id, imageUrl)}
                      alt="Meal Preview"
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  </div>
                )}
              </div>

              {/* Availability Toggle */}
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="meal-avail"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="w-4 h-4 text-[#E85D04] rounded border-[#E6DCD2] focus:ring-[#E85D04]"
                />
                <label htmlFor="meal-avail" className="text-xs font-medium text-[#1E120D]">
                  Mark as available for ordering
                </label>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#E6DCD2]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E6DCD2] text-[#52443C] hover:bg-[#FAF6F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploadingImage}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold rounded-lg bg-[#E85D04] text-white hover:bg-[#D45300] transition-colors disabled:opacity-50"
                >
                  {saving && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  {editingMeal ? "Update Meal" : "Create Meal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-sm w-full border border-[#E6DCD2] p-6 shadow-xl space-y-4">
            <div className="w-10 h-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-5 h-5" />
            </div>
            <div className="text-center">
              <h3 className="font-serif font-bold text-base text-[#1E120D]">Delete Meal</h3>
              <p className="text-xs text-[#7D6B61] mt-1">
                Are you sure you want to delete this meal record? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                disabled={deleting}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-[#E6DCD2] text-[#52443C] hover:bg-[#FAF6F0]"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteMeal(deletingId)}
                disabled={deleting}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
