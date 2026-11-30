"use client";

import React, { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  Settings,
  RefreshCw,
  Save,
  CheckCircle,
  AlertCircle,
  Phone,
  Truck,
  Store,
  DollarSign,
  Power,
  Info,
} from "lucide-react";

interface SettingItem {
  key: string;
  value: any;
  description?: string;
}

export default function BusinessSettingsPage() {
  const [settings, setSettings] = useState<Record<string, any>>({
    business_name: "BITEMO",
    whatsapp_phone: "2348012345678",
    delivery_fee: 1500,
    currency_symbol: "₦",
    is_kitchen_open: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchSettings = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.from("bitemo_settings").select("*");

      if (error) throw error;
      if (data && data.length > 0) {
        const loaded: Record<string, any> = {};
        data.forEach((row) => {
          loaded[row.key] = row.value;
        });
        setSettings((prev) => ({ ...prev, ...loaded }));
      }
    } catch (err: any) {
      console.error("Error loading settings:", err);
      setMessage({ type: "error", text: err.message || "Failed to load settings." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();

      const deliveryFeeNum = Number(settings.delivery_fee);
      if (isNaN(deliveryFeeNum) || deliveryFeeNum < 0) {
        throw new Error("Delivery fee must be a valid non-negative number.");
      }

      const updates = [
        {
          key: "business_name",
          value: settings.business_name?.trim() || "BITEMO",
          description: "Name of the restaurant/business",
          updated_at: new Date().toISOString(),
        },
        {
          key: "whatsapp_phone",
          value: settings.whatsapp_phone?.replace(/[^0-9]/g, "") || "2348012345678",
          description: "Official WhatsApp business phone number",
          updated_at: new Date().toISOString(),
        },
        {
          key: "delivery_fee",
          value: deliveryFeeNum,
          description: "Flat delivery fee in Naira",
          updated_at: new Date().toISOString(),
        },
        {
          key: "currency_symbol",
          value: settings.currency_symbol || "₦",
          description: "Currency symbol",
          updated_at: new Date().toISOString(),
        },
        {
          key: "is_kitchen_open",
          value: Boolean(settings.is_kitchen_open),
          description: "Toggle kitchen open/closed",
          updated_at: new Date().toISOString(),
        },
      ];

      const { error } = await supabase
        .from("bitemo_settings")
        .upsert(updates, { onConflict: "key" });

      if (error) throw error;

      setMessage({
        type: "success",
        text: "Business settings saved successfully. Dynamic checkout and WhatsApp links are now updated.",
      });
    } catch (err: any) {
      console.error("Error saving settings:", err);
      setMessage({ type: "error", text: err.message || "Failed to save settings." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1E120D]">
            Business Settings
          </h1>
          <p className="text-sm text-[#7D6B61] mt-1">
            Configure restaurant identity, official WhatsApp contact, and dynamic delivery fees.
          </p>
        </div>
        <button
          onClick={fetchSettings}
          disabled={loading}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg border border-[#E6DCD2] bg-white text-[#1E120D] hover:bg-[#F3ECE4] transition-colors disabled:opacity-50 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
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

      {/* Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* General Store Info */}
        <div className="bg-white rounded-xl border border-[#E6DCD2] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E6DCD2]">
            <Store className="w-5 h-5 text-[#E85D04]" />
            <h2 className="font-serif font-bold text-base text-[#1E120D]">
              Restaurant & Brand Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                Business Name
              </label>
              <input
                type="text"
                required
                value={settings.business_name}
                onChange={(e) =>
                  setSettings({ ...settings, business_name: e.target.value })
                }
                placeholder="BITEMO"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
              />
              <p className="text-[11px] text-[#7D6B61] mt-1">
                Used across receipts, order notifications, and page headers.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                Currency Symbol
              </label>
              <input
                type="text"
                required
                value={settings.currency_symbol}
                onChange={(e) =>
                  setSettings({ ...settings, currency_symbol: e.target.value })
                }
                placeholder="₦"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
              />
              <p className="text-[11px] text-[#7D6B61] mt-1">
                Default currency symbol (e.g. ₦ for Nigerian Naira).
              </p>
            </div>
          </div>
        </div>

        {/* WhatsApp & Communications */}
        <div className="bg-white rounded-xl border border-[#E6DCD2] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E6DCD2]">
            <Phone className="w-5 h-5 text-emerald-600" />
            <h2 className="font-serif font-bold text-base text-[#1E120D]">
              WhatsApp Order Channel
            </h2>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#1E120D] mb-1">
              Kitchen WhatsApp Number (International format without +)
            </label>
            <input
              type="text"
              required
              value={settings.whatsapp_phone}
              onChange={(e) =>
                setSettings({ ...settings, whatsapp_phone: e.target.value })
              }
              placeholder="2348012345678"
              className="w-full px-3.5 py-2.5 text-sm font-mono rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
            />
            <p className="text-[11px] text-[#7D6B61] mt-1">
              Customer checkout automatically routes completed orders to this WhatsApp number for direct kitchen communication.
            </p>
          </div>
        </div>

        {/* Delivery Logistics */}
        <div className="bg-white rounded-xl border border-[#E6DCD2] p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E6DCD2]">
            <Truck className="w-5 h-5 text-[#E85D04]" />
            <h2 className="font-serif font-bold text-base text-[#1E120D]">
              Delivery Logistics & Fees
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E120D] mb-1">
                Flat Delivery Fee in Naira (₦)
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#7D6B61] font-bold">
                  ₦
                </span>
                <input
                  type="number"
                  required
                  min={0}
                  step={50}
                  value={settings.delivery_fee}
                  onChange={(e) =>
                    setSettings({ ...settings, delivery_fee: e.target.value })
                  }
                  placeholder="1500"
                  className="w-full pl-8 pr-4 py-2.5 text-sm font-mono font-bold rounded-lg border border-[#E6DCD2] focus:outline-none focus:border-[#E85D04]"
                />
              </div>
              <p className="text-[11px] text-[#7D6B61] mt-1">
                This exact amount is automatically applied to customer carts and validated on the database level.
              </p>
            </div>

            <div className="flex flex-col justify-center">
              <label className="block text-xs font-semibold text-[#1E120D] mb-2">
                Kitchen Status Toggle
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(settings.is_kitchen_open)}
                  onChange={(e) =>
                    setSettings({ ...settings, is_kitchen_open: e.target.checked })
                  }
                  className="w-5 h-5 text-[#E85D04] rounded border-[#E6DCD2] focus:ring-[#E85D04]"
                />
                <span className="text-sm font-medium text-[#1E120D]">
                  Kitchen is Open for Orders
                </span>
              </label>
              <p className="text-[11px] text-[#7D6B61] mt-1">
                Uncheck to temporarily pause new order reception.
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-lg bg-[#E85D04] text-white hover:bg-[#D45300] transition-colors disabled:opacity-50 shadow-sm"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? "Saving Changes..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
