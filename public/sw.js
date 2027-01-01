/**
 * HotGraphic Zodiac — Network-First PWA Service Worker
 * Keeps the installed app 100% live-connected to chart.hotgraphicksa.com (real-time credits, reports & updates)
 * while enabling native Android/Chrome/Edge installation and fast icon/asset caching.
 */
const CACHE_NAME = "hotgraphic-zodiac-v4";
const SHELL_ASSETS = [
  "/icon-192.png",
  "/icon-512.png",
  "/apple-touch-icon.png",
  "/manifest.webmanifest",
  "/fonts/Janna-LT-Regular.ttf",
  "/fonts/Janna-LT-Bold.ttf",
  "/fonts/Basic-Sans-Regular.ttf",
  "/fonts/Basic-Sans-Heavy.ttf"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/paid/")) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && SHELL_ASSETS.includes(url.pathname)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
