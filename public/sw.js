/*
 * Phase 1 service worker.
 * Network only: no runtime cache, offline claim, or private-data caching.
 * A fetch handler keeps the app eligible for PWA install checks where supported.
 */
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  event.respondWith(fetch(event.request));
});
