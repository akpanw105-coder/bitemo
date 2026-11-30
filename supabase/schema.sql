-- BITEMO Database Schema
-- Run this in your Supabase SQL editor to create the required tables and security policies

-- 1. Create Meals Table
CREATE TABLE IF NOT EXISTS public.meals (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL,
    image_url TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('rice', 'grills', 'soups', 'sides')),
    category_name TEXT,
    is_available BOOLEAN DEFAULT true,
    available_quantity INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    delivery_address TEXT NOT NULL,
    special_instructions TEXT,
    subtotal INTEGER NOT NULL,
    delivery_fee INTEGER NOT NULL,
    total_amount INTEGER NOT NULL,
    status TEXT DEFAULT 'pending_whatsapp',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Create Order Items Table
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
    meal_id TEXT NOT NULL,
    meal_name TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    unit_price INTEGER NOT NULL,
    total_price INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Enable Row Level Security (RLS)
ALTER TABLE public.meals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- 5. Public Read Policies for Meals
CREATE POLICY "Public can view available meals"
    ON public.meals FOR SELECT
    USING (true);

-- 6. Public Insert Policies for Orders & Items (Anonymous customer checkout)
CREATE POLICY "Public can insert orders"
    ON public.orders FOR INSERT
    WITH CHECK (true);

CREATE POLICY "Public can insert order items"
    ON public.order_items FOR INSERT
    WITH CHECK (true);

-- 7. Seed Initial Meals
INSERT INTO public.meals (id, name, description, price, image_url, category, category_name, is_available, available_quantity)
VALUES
  ('jollof-chicken', 'Party Jollof & Chicken', 'Firewood-kissed basmati jollof served with peppered grilled chicken thigh and sweet dodo plantain.', 5500, '/images/meals/party-jollof-chicken.webp', 'rice', 'Rice & Swallows', true, 8),
  ('beef-suya', 'Beef Suya Skewers', 'Char-grilled sirloin strips coated in house yaji peanut spice, fresh red onions, and ripe tomatoes.', 4200, '/images/meals/beef-suya.webp', 'grills', 'Grills & Suya', true, 4),
  ('egusi-pounded-yam', 'Egusi & Pounded Yam', 'Slow-simmered melon seed soup with stockfish, tender beef, and pumpkin leaves, paired with smooth pounded yam.', 6800, '/images/meals/egusi-pounded-yam.webp', 'soups', 'Soups', true, 11),
  ('catfish-pepper-soup', 'Catfish Pepper Soup', 'Fresh point-and-kill catfish simmered in aromatic calabash nutmeg broth with scent leaves and boiled yam.', 7500, '/images/meals/catfish-pepper-soup.webp', 'soups', 'Soups', false, 0),
  ('ofada-ayamase', 'Ofada & Ayamase Stew', 'Unpolished local Ofada rice with spicy bleached-palm green pepper stew, assorted beef, and boiled egg.', 6200, '/images/meals/ofada-ayamase.webp', 'rice', 'Rice & Swallows', true, 6),
  ('zobo-puff-puff', 'Zobo & Puff-Puff Box', 'Spiced pineapple-hibiscus Zobo paired with 6 warm, pillowy golden puff-puff balls.', 2500, '/images/meals/zobo-puff-puff.webp', 'sides', 'Sides & Drinks', true, 15)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  price = EXCLUDED.price,
  image_url = EXCLUDED.image_url,
  category = EXCLUDED.category,
  category_name = EXCLUDED.category_name,
  is_available = EXCLUDED.is_available,
  available_quantity = EXCLUDED.available_quantity;
