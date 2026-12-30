// Increase the revision whenever a precached file changes.
const revision = 6;
const scope = new URL(self.registration.scope);
const cachePrefix = `ryadom:${scope.pathname}:`;
const cacheName = `${cachePrefix}${revision}`;
const entryUrl = new URL("./index.html", scope).href;
const assets = new Set([
  "./index.html",
  "./styles.css",
  "./diary.css",
  "./welcome.css",
  "./welcome.mjs",
  "./app.js",
  "./features.js",
  "./core.mjs",
  "./i18n.mjs",
  "./weeks.mjs",
  "./development.mjs",
  "./baby.mjs",
  "./mother.mjs",
  "./early.mjs",
  "./middle.mjs",
  "./late.mjs",
  "./growth.mjs",
  "./baby/3.webp",
  "./baby/4.webp",
  "./baby/5.webp",
  "./baby/6.webp",
  "./baby/7.webp",
  "./baby/8.webp",
  "./baby/9.webp",
  "./baby/10.webp",
  "./baby/11.webp",
  "./baby/12.webp",
  "./baby/13.webp",
  "./baby/14.webp",
  "./baby/15.webp",
  "./baby/16.webp",
  "./baby/17.webp",
  "./baby/18.webp",
  "./baby/19.webp",
  "./baby/20.webp",
  "./baby/21.webp",
  "./baby/22.webp",
  "./baby/23.webp",
  "./baby/24.webp",
  "./baby/25.webp",
  "./baby/26.webp",
  "./baby/27.webp",
  "./baby/28.webp",
  "./baby/29.webp",
  "./baby/30.webp",
  "./baby/31.webp",
  "./baby/32.webp",
  "./baby/33.webp",
  "./baby/34.webp",
  "./baby/35.webp",
  "./baby/36.webp",
  "./baby/37.webp",
  "./baby/38.webp",
  "./baby/39.webp",
  "./baby/40.webp",
  "./baby/41.webp",
  "./baby/42.webp",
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
