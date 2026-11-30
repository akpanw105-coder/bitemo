export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Meal {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: "rice" | "grills" | "soups" | "sides";
  category_name?: string;
  is_available: boolean;
  available_quantity: number;
  created_at?: string;
}

export interface OrderItemInput {
  meal_id: string;
  meal_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface OrderInput {
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  special_instructions?: string;
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status?: string;
  items: OrderItemInput[];
}

export interface CartItem {
  meal: Meal;
  quantity: number;
}
