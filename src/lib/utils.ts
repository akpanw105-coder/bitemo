export function formatNaira(amount: number): string {
  return "₦" + amount.toLocaleString("en-NG");
}

export const DEFAULT_DELIVERY_FEE = 1500;

export const WHATSAPP_PHONE = process.env.NEXT_PUBLIC_WHATSAPP_PHONE || "2348012345678";

export const FALLBACK_MEAL_IMAGE = "/images/fallback-meal.webp";

export const LOCAL_MEAL_IMAGES: Record<string, string> = {
  "jollof-chicken": "/images/meals/party-jollof-chicken.webp",
  "beef-suya": "/images/meals/beef-suya.webp",
  "egusi-pounded-yam": "/images/meals/egusi-pounded-yam.webp",
  "catfish-pepper-soup": "/images/meals/catfish-pepper-soup.webp",
  "ofada-ayamase": "/images/meals/ofada-ayamase.webp",
  "zobo-puff-puff": "/images/meals/zobo-puff-puff.webp",
};

/**
 * Resolves a meal image URL safely to a local image.
 * If the image is missing, invalid, or an external URL (e.g. lh3.googleusercontent.com),
 * it resolves based on mealId or falls back to FALLBACK_MEAL_IMAGE.
 */
export function resolveMealImageUrl(mealId?: string, currentImageUrl?: string): string {
  // If currentImageUrl is a valid local path starting with /images/
  if (currentImageUrl && currentImageUrl.startsWith("/images/")) {
    return currentImageUrl;
  }

  // Try matching by mealId in known catalog
  if (mealId && LOCAL_MEAL_IMAGES[mealId]) {
    return LOCAL_MEAL_IMAGES[mealId];
  }

  return FALLBACK_MEAL_IMAGE;
}
