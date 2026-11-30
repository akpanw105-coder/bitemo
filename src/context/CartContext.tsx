"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CartItem, Meal } from "@/types/database";
import { DEFAULT_DELIVERY_FEE, resolveMealImageUrl } from "@/lib/utils";
import { getSettings } from "@/lib/supabase/api";

interface CartContextType {
  items: CartItem[];
  addToCart: (meal: Meal, quantity?: number) => { success: boolean; message?: string };
  updateQuantity: (mealId: string, quantity: number) => { success: boolean; message?: string };
  removeFromCart: (mealId: string) => void;
  clearCart: () => void;
  totalItemsCount: number;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  businessSettings: {
    delivery_fee: number;
    whatsapp_phone: string;
    business_name: string;
    currency_symbol: string;
    is_kitchen_open: boolean;
  };
  isLoaded: boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "bitemo_customer_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [businessSettings, setBusinessSettings] = useState({
    delivery_fee: DEFAULT_DELIVERY_FEE,
    whatsapp_phone: "2348012345678",
    business_name: "BITEMO",
    currency_symbol: "₦",
    is_kitchen_open: true,
  });

  // Fetch dynamic business settings
  useEffect(() => {
    async function loadSettings() {
      try {
        const settings = await getSettings();
        if (settings) {
          setBusinessSettings(settings);
        }
      } catch (err) {
        console.error("Failed to load business settings in CartContext:", err);
      }
    }
    loadSettings();
  }, []);

  // Initialize from localStorage and sanitize stale image URLs
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Sanitize every meal's image URL against current local catalog
          const sanitizedItems: CartItem[] = parsed.map((item) => {
            if (item && item.meal) {
              const safeImageUrl = resolveMealImageUrl(item.meal.id, item.meal.image_url);
              return {
                ...item,
                meal: {
                  ...item.meal,
                  image_url: safeImageUrl,
                },
              };
            }
            return item;
          });
          setItems(sanitizedItems);
        }
      }
    } catch (err) {
      console.error("Failed to read cart from localStorage:", err);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Persist to localStorage on change
  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.error("Failed to save cart to localStorage:", err);
    }
  }, [items, isLoaded]);

  const addToCart = (meal: Meal, quantity: number = 1): { success: boolean; message?: string } => {
    if (!meal.is_available || meal.available_quantity <= 0) {
      return { success: false, message: `${meal.name} is sold out today.` };
    }

    // Ensure meal has sanitized image url
    const safeMeal: Meal = {
      ...meal,
      image_url: resolveMealImageUrl(meal.id, meal.image_url),
    };

    const existingIndex = items.findIndex((item) => item.meal.id === safeMeal.id);
    const currentQty = existingIndex > -1 ? items[existingIndex].quantity : 0;
    const requestedQty = currentQty + quantity;

    if (requestedQty > safeMeal.available_quantity) {
      return {
        success: false,
        message: `Only ${safeMeal.available_quantity} plates left for ${safeMeal.name}.`,
      };
    }

    setItems((prev) => {
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: requestedQty,
        };
        return updated;
      }
      return [...prev, { meal, quantity }];
    });

    return { success: true };
  };

  const updateQuantity = (mealId: string, quantity: number): { success: boolean; message?: string } => {
    if (quantity <= 0) {
      removeFromCart(mealId);
      return { success: true };
    }

    const item = items.find((i) => i.meal.id === mealId);
    if (!item) return { success: false };

    if (quantity > item.meal.available_quantity) {
      return {
        success: false,
        message: `Only ${item.meal.available_quantity} plates available.`,
      };
    }

    setItems((prev) =>
      prev.map((i) => (i.meal.id === mealId ? { ...i, quantity } : i))
    );
    return { success: true };
  };

  const removeFromCart = (mealId: string) => {
    setItems((prev) => prev.filter((i) => i.meal.id !== mealId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItemsCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = items.reduce(
    (acc, item) => acc + item.meal.price * item.quantity,
    0
  );
  const deliveryFee = items.length > 0 ? (businessSettings.delivery_fee ?? DEFAULT_DELIVERY_FEE) : 0;
  const totalAmount = subtotal + deliveryFee;

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItemsCount,
        subtotal,
        deliveryFee,
        totalAmount,
        businessSettings,
        isLoaded,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
