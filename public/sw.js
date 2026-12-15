"use strict";

const messages = {
  zh: {
    body: "你有一条新的提醒，请登录查看。",
  },
  en: {
    body: "You have a new reminder. Sign in to view it.",
  },
  ms: {
    body: "Anda mempunyai peringatan baharu. Log masuk untuk melihatnya.",
  },
};

self.addEventListener("install", () => {
  // No private financial data is cached.
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  event.waitUntil((async () => {
    if (!event.data) return;

    let payload;

    try {
      payload = event.data.json();
    } catch {
      return;
    }

    if (
      !payload ||
      payload.version !== 1 ||
      payload.type !== "daily-account-reminder"
    ) {
      return;
    }

    const language = ["zh", "en", "ms"].includes(
      payload.language
    )
      ? payload.language
      : "en";

    await self.registration.showNotification(
      "Daily Account",
      {
        body: messages[language].body,
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        tag: "daily-account-reminder",
        renotify: false,
        data: {
          type: "daily-account-reminder",
        },
      }
    );
  })());
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil((async () => {
    const target = new URL(
      "/notifications",
      self.location.origin
    ).href;

    const windows = await self.clients.matchAll({
      type: "window",
      includeUncontrolled: true,
    });

    for (const client of windows) {
      if (client.url === target) {
        await client.focus();
        return;
      }
    }

    await self.clients.openWindow(target);
  })());
});

// No fetch interception.
// No financial data caching.
