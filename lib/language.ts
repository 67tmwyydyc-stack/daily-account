
"use client";

import { useSyncExternalStore } from "react";

export type Language = "en" | "zh" | "ms";

export const languages = [
  { code: "en", label: "English" },
  { code: "zh", label: "\u7b80\u4f53\u4e2d\u6587" },
  { code: "ms", label: "Bahasa Melayu" },
] as const;

const STORAGE_KEY = "daily-account-language";
const LANGUAGE_EVENT = "daily-account-language-change";

let fallbackLanguage: Language = "en";

function getLanguage(): Language {
  if (typeof window === "undefined") {
    return "en";
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === "en" || saved === "zh" || saved === "ms") {
      return saved;
    }
  } catch {
    return fallbackLanguage;
  }

  return fallbackLanguage;
}

function getServerLanguage(): Language {
  return "en";
}

function subscribe(callback: () => void) {
  window.addEventListener(LANGUAGE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(LANGUAGE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function setLanguage(language: Language) {
  fallbackLanguage = language;

  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Keep language available for the current session.
  }

  window.dispatchEvent(new Event(LANGUAGE_EVENT));
}

export function useLanguage() {
  const language = useSyncExternalStore(
    subscribe,
    getLanguage,
    getServerLanguage
  );

  return {
    language,
    setLanguage,
    languages,
  };
}
