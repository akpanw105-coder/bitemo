import { supabase, isSupabaseConfigured } from "./client";
import { Meal, OrderInput } from "@/types/database";
import { INITIAL_MEALS } from "@/lib/data/meals";

export async function getTodayMeals(menuDate?: string): Promise<Meal[]> {
  if (!isSupabaseConfigured || !supabase) {
    return INITIAL_MEALS;
  }

  try {
    const today = menuDate || new Date().toISOString().split("T")[0];

    // Try daily menu first
    const { data: dailyData, error: dailyError } = await supabase
      .from("bitemo_daily_menus")
      .select("*, meal:bitemo_meals(*)")
      .eq("menu_date", today)
      .eq("is_available", true);

    if (!dailyError && dailyData && dailyData.length > 0) {
      return dailyData.map((item: any) => ({
        ...item.meal,
        available_quantity: item.available_quantity,
        is_available: item.is_available,
      })) as Meal[];
    }

    // Fallback: show all available meals from master table
    const { data, error } = await supabase
      .from("bitemo_meals")
      .select("*")
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) {
      console.warn("Supabase returned error or empty:", error);
      return INITIAL_MEALS;
    }
    return data as Meal[];
  } catch (err) {
    console.error("Failed to fetch meals:", err);
    return INITIAL_MEALS;
  }
}

export async function getSettings(): Promise<{
  delivery_fee: number;
  whatsapp_phone: string;
  business_name: string;
  currency_symbol: string;
  is_kitchen_open: boolean;
}> {
  const defaults = {
    delivery_fee: 1500,
    whatsapp_phone: "2348012345678",
    business_name: "BITEMO",
    currency_symbol: "₦",
    is_kitchen_open: true,
  };

  if (!isSupabaseConfigured || !supabase) {
    return defaults;
  }
  try {
    const { data, error } = await supabase.from("bitemo_settings").select("*");
    if (error || !data) return defaults;
    const result: Record<string, any> = { ...defaults };
    for (const row of data) {
      result[row.key] = row.value;
    }
    return {
      delivery_fee: Number(result.delivery_fee) || 1500,
      whatsapp_phone: String(result.whatsapp_phone || "2348012345678"),
      business_name: String(result.business_name || "BITEMO"),
      currency_symbol: String(result.currency_symbol || "₦"),
      is_kitchen_open: result.is_kitchen_open !== false,
    };
  } catch {
    return defaults;
  }
}

export async function createOrder(
  orderInput: OrderInput
): Promise<{ success: boolean; orderId?: string; error?: string }> {
  if (!isSupabaseConfigured || !supabase) {
    const fallbackId = "BM-" + Math.floor(100000 + Math.random() * 900000);
    return { success: true, orderId: fallbackId };
  }

  try {
    // Call the server-side RPC function which validates stock, calculates authoritative prices,
    // decrements inventory atomically and inserts order + items securely.
    const { data: rpcData, error: rpcError } = await supabase.rpc("bitemo_place_order", {
      p_customer_name: orderInput.customer_name,
      p_customer_phone: orderInput.customer_phone,
      p_delivery_address: orderInput.delivery_address,
      p_special_instructions: orderInput.special_instructions || null,
      p_items: orderInput.items.map((it) => ({
        meal_id: it.meal_id,
        quantity: it.quantity,
      })),
    });

    if (rpcError) {
      console.error("RPC order error:", rpcError);
      return { success: false, error: rpcError.message };
    }

    if (rpcData && rpcData.order_number) {
      return { success: true, orderId: rpcData.order_number };
    }

    return { success: true, orderId: "BM-" + Math.floor(100000 + Math.random() * 900000) };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to place order";
    return { success: false, error: message };
  }
}
