-- BITEMO Schema and Security Migration
-- Tables: bitemo_meals, bitemo_daily_menus, bitemo_orders, bitemo_order_items, bitemo_settings, bitemo_admin_profiles

-- Helper function to check admin rights
CREATE OR REPLACE FUNCTION public.is_bitemo_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.bitemo_admin_profiles
    WHERE user_id = auth.uid()
  );
$$;

-- Server-side Order Placement & Stock Validation Function
CREATE OR REPLACE FUNCTION public.bitemo_place_order(
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_delivery_address TEXT,
  p_special_instructions TEXT,
  p_items JSONB
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_delivery_fee INT := 1500;
  v_subtotal INT := 0;
  v_total_amount INT := 0;
  v_order_id UUID;
  v_order_number TEXT;
  v_item RECORD;
  v_meal RECORD;
  v_item_total INT;
  v_today DATE := CURRENT_DATE;
  v_daily_menu RECORD;
BEGIN
  -- Get active delivery fee from settings
  SELECT COALESCE((value::text)::int, 1500) INTO v_delivery_fee
  FROM public.bitemo_settings
  WHERE key = 'delivery_fee';

  IF v_delivery_fee IS NULL THEN
    v_delivery_fee := 1500;
  END IF;

  -- Validate inputs
  IF trim(p_customer_name) = '' THEN
    RAISE EXCEPTION 'Customer name is required';
  END IF;
  IF trim(p_customer_phone) = '' THEN
    RAISE EXCEPTION 'Customer phone is required';
  END IF;
  IF trim(p_delivery_address) = '' THEN
    RAISE EXCEPTION 'Delivery address is required';
  END IF;
  IF jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart cannot be empty';
  END IF;

  -- Generate order number
  v_order_number := 'BM-' || floor(100000 + random() * 900000)::text;

  -- First pass: validate stock and prices
  FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(meal_id TEXT, quantity INT)
  LOOP
    IF v_item.quantity <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity for meal %', v_item.meal_id;
    END IF;

    -- Lock meal record
    SELECT * INTO v_meal
    FROM public.bitemo_meals
    WHERE id = v_item.meal_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Meal % not found', v_item.meal_id;
    END IF;

    IF NOT v_meal.is_available THEN
      RAISE EXCEPTION 'Meal "%" is currently marked unavailable', v_meal.name;
    END IF;

    -- Check daily menu if exists for today
    SELECT * INTO v_daily_menu
    FROM public.bitemo_daily_menus
    WHERE menu_date = v_today AND meal_id = v_item.meal_id
    FOR UPDATE;

    IF FOUND THEN
      IF NOT v_daily_menu.is_available THEN
        RAISE EXCEPTION 'Meal "%" is sold out today', v_meal.name;
      END IF;
      IF v_daily_menu.available_quantity IS NOT NULL AND v_daily_menu.available_quantity < v_item.quantity THEN
        RAISE EXCEPTION 'Insufficient stock for meal "%". Only % remaining today.', v_meal.name, v_daily_menu.available_quantity;
      END IF;
    ELSE
      -- Fallback to meal stock
      IF v_meal.available_quantity IS NOT NULL AND v_meal.available_quantity < v_item.quantity THEN
        RAISE EXCEPTION 'Insufficient stock for meal "%". Only % remaining.', v_meal.name, v_meal.available_quantity;
      END IF;
    END IF;

    v_item_total := v_meal.price * v_item.quantity;
    v_subtotal := v_subtotal + v_item_total;
  END LOOP;

  v_total_amount := v_subtotal + v_delivery_fee;

  -- Insert order
  INSERT INTO public.bitemo_orders (
    order_number,
    customer_name,
    customer_phone,
    delivery_address,
    special_instructions,
    subtotal,
    delivery_fee,
    total_amount,
    status
  ) VALUES (
    v_order_number,
    p_customer_name,
    p_customer_phone,
    p_delivery_address,
    p_special_instructions,
    v_subtotal,
    v_delivery_fee,
    v_total_amount,
    'Pending'
  ) RETURNING id INTO v_order_id;

  -- Second pass: insert order items and decrement stock
  FOR v_item IN SELECT * FROM jsonb_to_recordset(p_items) AS x(meal_id TEXT, quantity INT)
  LOOP
    SELECT * INTO v_meal FROM public.bitemo_meals WHERE id = v_item.meal_id;

    v_item_total := v_meal.price * v_item.quantity;

    INSERT INTO public.bitemo_order_items (
      order_id,
      meal_id,
      meal_name,
      quantity,
      unit_price,
      total_price
    ) VALUES (
      v_order_id,
      v_meal.id,
      v_meal.name,
      v_item.quantity,
      v_meal.price,
      v_item_total
    );

    -- Decrement daily menu stock if present
    SELECT * INTO v_daily_menu
    FROM public.bitemo_daily_menus
    WHERE menu_date = v_today AND meal_id = v_item.meal_id;

    IF FOUND AND v_daily_menu.available_quantity IS NOT NULL THEN
      UPDATE public.bitemo_daily_menus
      SET available_quantity = GREATEST(0, available_quantity - v_item.quantity),
          is_available = CASE WHEN (available_quantity - v_item.quantity) <= 0 THEN false ELSE is_available END,
          updated_at = timezone('utc', now())
      WHERE id = v_daily_menu.id;
    END IF;

    -- Also decrement meal available_quantity
    IF v_meal.available_quantity IS NOT NULL THEN
      UPDATE public.bitemo_meals
      SET available_quantity = GREATEST(0, available_quantity - v_item.quantity),
          is_available = CASE WHEN (available_quantity - v_item.quantity) <= 0 THEN false ELSE is_available END,
          updated_at = timezone('utc', now())
      WHERE id = v_meal.id;
    END IF;
  END LOOP;

  RETURN jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'order_number', v_order_number,
    'subtotal', v_subtotal,
    'delivery_fee', v_delivery_fee,
    'total_amount', v_total_amount
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.bitemo_place_order(TEXT, TEXT, TEXT, TEXT, JSONB) TO anon, authenticated;
