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
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const update = () => {
      setOnline(navigator.onLine);
    };

    update();

    window.addEventListener("online", update);
    window.addEventListener("offline", update);

    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (online) {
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
