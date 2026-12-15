"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  MOBILE_NAVIGATION,
  MOBILE_FEATURES,
  type MobileNavigationId,
} from "@/lib/mobile/config";

import {
  mobileTranslations,
} from "@/lib/mobile/translations";

function NavigationIcon({
  id,
}: {
  id: MobileNavigationId;
}) {
  const paths = {
    dashboard: "M3 10l9-7 9 7v10H3z M9 20v-7h6v7",
    books: "M4 4h7v16H4z M13 4h7v16h-7z",
    history: "M3 12a9 9 0 1 0 3-7 M3 4v6h6 M12 7v5l4 2",
    reports: "M4 20V10 M10 20V4 M16 20v-7 M22 20H2",
  };

  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[id]} />
    </svg>
  );
}

export default function MobileBottomNavigation({
  language,
}: {
  language: keyof typeof mobileTranslations;
}) {
  const pathname = usePathname();

  if (!MOBILE_FEATURES.bottomNavigation) {
    return null;
  }

  const t = mobileTranslations[language];

  return (
    <nav
      aria-label={t.navigation}
      className="mobile-safe-bottom fixed inset-x-0 bottom-0 z-40 border-t bg-white md:hidden"
    >
      <div className="grid grid-cols-4">
        {MOBILE_NAVIGATION.map(item => {
          const active =
            pathname === item.href ||
            pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.id}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={
                "mobile-touch-target flex flex-col items-center justify-center gap-1 py-3 text-xs " +
                (active
                  ? "font-semibold text-emerald-700"
                  : "text-gray-500")
              }
            >
              <NavigationIcon id={item.id} />
              <span>{t[item.id]}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
