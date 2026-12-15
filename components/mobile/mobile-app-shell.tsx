"use client";

import type { ReactNode } from "react";

import {
  MOBILE_FEATURES,
} from "@/lib/mobile/config";

import MobileBottomNavigation from "./mobile-bottom-navigation";
import MobileNetworkStatus from "./mobile-network-status";

type Props = {
  children: ReactNode;
  language: "zh" | "en" | "ms";
};

export default function MobileAppShell({
  children,
  language,
}: Props) {
  return (
    <div className="mobile-content mobile-safe-horizontal">
      <MobileNetworkStatus language={language} />

      <div className={
        MOBILE_FEATURES.bottomNavigation
          ? "mobile-bottom-space"
          : undefined
      }>
        {children}
      </div>

      <MobileBottomNavigation
        language={language}
      />
    </div>
  );
}
