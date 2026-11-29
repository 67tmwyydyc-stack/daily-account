
"use client";

import { Globe } from "lucide-react";
import { useEffect } from "react";
import { useLanguage, type Language } from "@/lib/language";

export default function LanguageSwitcher() {
  const { language, setLanguage, languages } = useLanguage();

  useEffect(() => {
    document.documentElement.lang =
      language === "zh" ? "zh-Hans" : language;
  }, [language]);

  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-[#C9D6CC] bg-white px-3 py-2.5 text-[#174D3B]">

      <Globe size={17} className="shrink-0" />

      <select
        aria-label={
          language === "zh"
            ? "选择语言"
            : language === "ms"
              ? "Pilih bahasa"
              : "Select language"
        }
        value={language}
        onChange={(event) =>
          setLanguage(event.target.value as Language)
        }
        className="cursor-pointer bg-transparent text-xs font-semibold outline-none sm:text-sm"
      >
        {languages.map((item) => (
          <option key={item.code} value={item.code}>
            {item.label}
          </option>
        ))}
      </select>

    </div>
  );
}
