"use client";

import { useEffect, useState } from "react";
import BookIcon from "./book-icon";

import {
  type BookIcon as BookIconType,
  type BookColor,
} from "@/lib/account-books/config";

import {
  isBusinessBook,
} from "@/lib/account-books/business-config";

import {
  getBookLogoUrl,
} from "@/lib/account-books/logo-api";

type Props = {
  bookId: string;
  bookType: string;
  icon: BookIconType;
  color: BookColor;
  size?: "sm" | "md" | "lg" | "xl";
  revision?: number;
};

const sizes = {
  sm: "h-9 w-9",
  md: "h-12 w-12",
  lg: "h-16 w-16",
  xl: "h-20 w-20",
};

export default function BookLogo({
  bookId,
  bookType,
  icon,
  color,
  size = "md",
  revision = 0,
}: Props) {
  const [image, setImage] = useState<{
    key: string;
    url: string;
  } | null>(null);

  const imageKey = `${bookId}:${bookType}:${revision}`;

  useEffect(() => {
    let active = true;

    if (!isBusinessBook(bookType)) {
      return;
    }

    getBookLogoUrl(bookId)
      .then((url) => {
        if (active) {
          setImage(
            url ? { key: imageKey, url } : null
          );
        }
      })
      .catch(() => {
        if (active) setImage(null);
      });

    return () => {
      active = false;
    };
  }, [bookId, bookType, imageKey]);

  if (
    !isBusinessBook(bookType) ||
    !image ||
    image.key !== imageKey
  ) {
    return (
      <BookIcon
        icon={icon}
        color={color}
        size={size}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} shrink-0 overflow-hidden rounded-xl border border-[#DDE5DB] bg-white`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.url}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setImage(null)}
        className="h-full w-full object-contain"
      />
    </div>
  );
}