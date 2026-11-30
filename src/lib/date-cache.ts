"use cache";

export async function getCachedDailyDate() {
  const now = new Date();
  return {
    dateIso: now.toISOString().split("T")[0],
    dateFormatted: now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    }),
  };
}
