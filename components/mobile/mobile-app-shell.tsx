"use client";

import { useEffect, type ReactNode } from "react";
import { useLanguage } from "@/lib/language";
import { MOBILE_FEATURES } from "@/lib/mobile/config";

import MobileBottomNavigation from "./mobile-bottom-navigation";
import MobileNetworkStatus from "./mobile-network-status";

type Props = {
  children: ReactNode;
  language?: "zh" | "en" | "ms";
  bookRole?: "owner" | "manager" | "staff";
};

export default function MobileAppShell({
  children,
  language: preferredLanguage,
  bookRole,
}: Props) {
  const { language: currentLanguage } = useLanguage();

  const language =
    preferredLanguage ?? currentLanguage;

  useEffect(() => {
    document.documentElement.lang =
      language === "zh" ? "zh-Hans" : language;
  }, [language]);

  return (
    <div className="mobile-content mobile-safe-horizontal min-w-0">
      <MobileNetworkStatus language={language} />

      <div className={
        MOBILE_FEATURES.bottomNavigation
          ? "mobile-bottom-space min-w-0"
          : "min-w-0"
      }>
        {children}
      </div>

      <MobileBottomNavigation
        language={language}
        bookRole={bookRole}
      />
    </div>
  );
}
