// Increase the revision whenever a precached file changes.
const revision = 2;
const scope = new URL(self.registration.scope);
const cachePrefix = `ryadom:${scope.pathname}:`;
const cacheName = `${cachePrefix}${revision}`;
const entryUrl = new URL("./index.html", scope).href;
const assets = new Set([
  "./index.html",
  "./styles.css",
  "./app.js",
  "./features.js",
  "./core.mjs",
  "./i18n.mjs",
  "./weeks.mjs",
  "./development.mjs",
  "./extras.mjs",
  "./hero.webp",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
].map((path) => new URL(path, scope).href));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...assets].map((url) => new Request(url, { cache: "reload" })));
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== scope.origin) return;

  const isAppPage = request.mode === "navigate"
    && (url.pathname === scope.pathname || url.pathname === new URL(entryUrl).pathname);
  const assetUrl = isAppPage ? entryUrl : url.href;
  if (!assets.has(assetUrl)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(assetUrl) ?? fetch(request);
  })());
});
