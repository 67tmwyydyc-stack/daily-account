"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  House,
  BookOpen,
  History,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  MOBILE_FEATURES,
} from "@/lib/mobile/config";

import {
  mobileTranslations,
} from "@/lib/mobile/translations";

const BOOK_PATTERN =
  /^\/account-books\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\/|$)/i;

export default function MobileBottomNavigation({
  language,
  bookRole,
}: {
  language: keyof typeof mobileTranslations;
  bookRole?: "owner" | "manager" | "staff";
}) {
  const pathname = usePathname().replace(/\/+$/, "") || "/";

  if (!MOBILE_FEATURES.bottomNavigation) {
    return null;
  }

  const t = mobileTranslations[language];
  const bookId = pathname.match(BOOK_PATTERN)?.[1];

  const canViewReports =
    bookId &&
    (bookRole === "owner" || bookRole === "manager");

  const bookPath = bookId
    ? `/account-books/${bookId}`
    : "/account-books";

  const items = [
    {
      id: "dashboard",
      label: t.dashboard,
      href: "/dashboard",
      icon: House,
      active: pathname === "/dashboard",
    },
    {
      id: "books",
      label: t.books,
      href: "/account-books",
      icon: BookOpen,
      active:
        (pathname === "/account-books" || pathname.startsWith("/account-books/")) &&
        !pathname.endsWith("/history") &&
        !pathname.endsWith("/reports"),
    },
    ...(canViewReports
      ? [
          {
            id: "history",
            label: t.history,
            href: `${bookPath}/history`,
            icon: History,
            active: pathname === `${bookPath}/history`,
          },
          {
            id: "reports",
            label: t.reports,
            href: `${bookPath}/reports`,
            icon: ChartNoAxesCombined,
            active: pathname === `${bookPath}/reports`,
          },
        ]
      : []),
  ];

  return (
    <nav
      aria-label={t.navigation}
      className="mobile-bottom-nav mobile-safe-horizontal mobile-safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-[#DDE5DB] bg-white md:hidden"
    >
      <div className={
        items.length === 4
          ? "grid grid-cols-4"
          : "grid grid-cols-2"
      }>
        {items.map(item => {
          const Icon = item.icon;

          return (
            <Link
              key={item.id}
              href={item.href}
              prefetch={false}
              aria-current={item.active ? "page" : undefined}
              className={
                "mobile-touch-target flex flex-col items-center justify-center gap-1 px-1 py-3 text-center text-xs " +
                (item.active
                  ? "font-bold text-[#174D3B]"
                  : "text-gray-500")
              }
            >
              <Icon size={23} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
