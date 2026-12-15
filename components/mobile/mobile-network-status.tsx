"use client";

import { useEffect, useState } from "react";

const messages = {
  zh: "网络已断开，请恢复连接后再提交账务记录。",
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
