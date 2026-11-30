import MenuHomePageClient from "@/components/MenuHomePageClient";
import { getCachedDailyDate } from "@/lib/date-cache";

export default async function MenuHomePage() {
  const { dateIso, dateFormatted } = await getCachedDailyDate();

  return (
    <MenuHomePageClient
      initialDateIso={dateIso}
      initialDateStr={dateFormatted}
    />
  );
}
