"use client";

import { useEffect, useState } from "react";

const messages = {
  zh: "\u7f51\u7edc\u5df2\u65ad\u5f00\uff0c\u8bf7\u6062\u590d\u8fde\u63a5\u540e\u518d\u63d0\u4ea4\u8d26\u52a1\u8bb0\u5f55\u3002",
  en: "You are offline. Reconnect before submitting financial records.",
  ms: "Tiada sambungan internet. Sambung semula sebelum menghantar rekod kewangan.",
} as const;

export default function MobileNetworkStatus({
  language,
}: {
  language: keyof typeof messages;
}) {
  const [state, setState] = useState<"online" | "offline" | "restored">("online");

  useEffect(() => {
    let timer: number | undefined;
    let offline = false;
    const update = () => {
      if (!navigator.onLine) {
        offline = true;
        window.clearTimeout(timer);
        setState("offline");
      } else if (offline) {
        offline = false;
        setState("restored");
        timer = window.setTimeout(() => setState("online"), 5000);
      }
    };

    update();

    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (state === "restored") {
    const restored = {
      zh: "\u7f51\u7edc\u5df2\u6062\u590d\u3002\u91cd\u8bd5\u524d\u8bf7\u5148\u6838\u5bf9\u8bb0\u5f55\u3002",
      en: "Back online. Check your records before retrying.",
      ms: "Sambungan pulih. Semak rekod sebelum mencuba lagi.",
    };
    return <div role="status" className="bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
      {restored[language]}
    </div>;
  }

  if (state === "online") {
    return null;
  }

  return (
    <div
      role="status"
      className="border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
    >
      {messages[language]}
    </div>
  );
}
