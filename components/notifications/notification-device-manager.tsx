"use client";

import { useEffect, useRef, useState } from "react";

import {
  Smartphone,
  ShieldCheck,
} from "lucide-react";

import {
  getNotificationDevices,
  disableNotificationDevice,
  disableAllNotificationDevices,
  type NotificationDevice,
} from "@/lib/notifications/device-api";

import {
  NOTIFICATION_FEATURES,
} from "@/lib/notifications/features";

import type {
  NotificationLanguage,
} from "@/lib/notifications/config";

const translations = {
  zh: {
    title: "通知设备管理",
    active: "已启用",
    inactive: "已停用",
    disable: "停用",
    disableAll: "停用全部设备",
    confirm: "确定停用通知设备？",
    empty: "暂无注册设备",
    loading: "加载中...",
    failed: "操作失败，请重试。",
    refresh: "重新加载",
  },
  en: {
    title: "Notification Devices",
    active: "Active",
    inactive: "Disabled",
    disable: "Disable",
    disableAll: "Disable All Devices",
    confirm: "Disable notification devices?",
    empty: "No registered devices",
    loading: "Loading...",
    failed: "Operation failed. Please try again.",
    refresh: "Reload",
  },
  ms: {
    title: "Peranti Notifikasi",
    active: "Aktif",
    inactive: "Tidak aktif",
    disable: "Nyahaktif",
    disableAll: "Nyahaktif Semua Peranti",
    confirm: "Nyahaktifkan peranti notifikasi?",
    empty: "Tiada peranti berdaftar",
    loading: "Memuatkan...",
    failed: "Operasi gagal. Sila cuba lagi.",
    refresh: "Muat Semula",
  },
};

export default function NotificationDeviceManager({
  language,
}: {
  language: NotificationLanguage;
}) {
  const t = translations[language];

  const [devices, setDevices] =
    useState<NotificationDevice[]>([]);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);

  const running = useRef(false);

  useEffect(() => {
    if (!NOTIFICATION_FEATURES.deviceManagement) return;

    let active = true;

    getNotificationDevices()
      .then((items) => {
        if (active) {
          setDevices(items);
          setFailed(false);
        }
      })
      .catch(() => {
        if (active) {
          setDevices([]);
          setFailed(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [revision]);

  async function disable(id?: string) {
    if (
      running.current ||
      !NOTIFICATION_FEATURES.deviceManagement ||
      !window.confirm(t.confirm)
    ) {
      return;
    }

    running.current = true;
    setBusy(true);
    setFailed(false);

    try {
      if (id) {
        await disableNotificationDevice(id);
      } else {
        await disableAllNotificationDevices();
      }

      setDevices([]);
      setLoading(true);
      setRevision((n) => n + 1);
    } catch {
      setFailed(true);
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  if (!NOTIFICATION_FEATURES.deviceManagement) {
    return null;
  }

  return (
    <section className="space-y-4 rounded-2xl border bg-white p-5">
      <header className="flex items-center gap-3 text-[#174D3B]">
        <ShieldCheck size={22} />
        <h2 className="font-bold">{t.title}</h2>
      </header>

      {failed && (
        <p role="alert" className="text-sm text-red-600">
          {t.failed}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">
          {t.loading}
        </p>
      ) : devices.length === 0 ? (
        <p className="text-sm text-gray-500">
          {t.empty}
        </p>
      ) : (
        devices.map((device) => (
          <div
            key={device.id}
            className="flex items-center gap-3 rounded-xl border p-3"
          >
            <Smartphone
              size={22}
              className="shrink-0 text-emerald-700"
            />

            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {device.device_name}
              </p>

              <p className="text-xs text-gray-500">
                {device.platform}
              </p>

              <p className="text-xs text-gray-600">
                {device.is_active
                  ? t.active
                  : t.inactive}
              </p>
            </div>

            {device.is_active && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void disable(device.id)}
                className="text-sm font-medium text-red-600"
              >
                {t.disable}
              </button>
            )}
          </div>
        ))
      )}

      <button
        type="button"
        disabled={busy || loading}
        onClick={() => {
          setLoading(true);
          setRevision((n) => n + 1);
        }}
        className="text-sm text-emerald-700"
      >
        {t.refresh}
      </button>

      <button
        type="button"
        disabled={busy || loading}
        onClick={() => void disable()}
        className="w-full rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700 disabled:opacity-50"
      >
        {t.disableAll}
      </button>
    </section>
  );
}
