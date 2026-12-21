"use client";

import { useLanguage } from "@/lib/language";
import { dashboardTranslations } from "@/lib/dashboard-translations";

export default function DashboardLoading() {
  const { language } = useLanguage();
  return dashboardTranslations[language].loading;
}
