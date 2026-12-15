"use strict";

self.addEventListener("install", () => {
  // No private data or application pages are cached.
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// No fetch interception.
// No financial data caching.
// Push delivery will be implemented separately.
