"use client";

import type { ReactNode } from "react";

import { useLanguage } from "@/lib/language";

import BookAccessGuard from "./book-access-guard";
import BookPinGuard from "./book-pin-guard";

type Props = {
  bookId: string;
  bookName: string;
  expectedRole: "owner" | "manager" | "staff";
  showSettings?: boolean;
  children: ReactNode;
};

export default function SecureBookAccess({
  bookId,
  bookName,
  expectedRole,
  showSettings = false,
  children,
}: Props) {
  const { language } = useLanguage();

  return (
    <BookAccessGuard
      key={`${bookId}:${expectedRole}`}
      bookId={bookId}
      expectedRole={expectedRole}
    >
      <BookPinGuard
        key={`${bookId}:${expectedRole}:pin`}
        bookId={bookId}
        bookName={bookName}
        language={language}
        owner={expectedRole === "owner"}
        showSettings={showSettings}
      >
        {children}
      </BookPinGuard>
    </BookAccessGuard>
  );
}