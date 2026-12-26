// scripts/offline.js prepends the asset manifest, build revision and byteRange.
const scope = self.registration.scope;
const prefix = "lifestack:" + scope + ":";
const cacheName = prefix + revision;
const urls = files.map((name) => new URL(name, scope).href);
const mainDocument = new URL("index.html", scope).href;
async function storeCourse() {
  const cache = await caches.open(cacheName);
  // addAll is atomic. An unsuccessful download cannot replace the previous build.
  await cache.addAll(
    urls.map(
      (url) => new Request(url, { cache: "reload", credentials: "omit" }),
    ),
  );
  // A stale Pages edge may briefly return a different index during a deployment.
  const html = await (await cache.match(mainDocument)).text();
  if (
    files.some(
      (path) =>
        /^assets\/index-.*\.(js|css)$/.test(path) && !html.includes(path),
    )
  )
    throw Error("Inconsistent build");
}
async function intact() {
  if (!(await caches.has(cacheName))) return false;
  const cache = await caches.open(cacheName);
  const keys = new Set((await cache.keys()).map((r) => r.url));
  return urls.every((url) => keys.has(url));
}
self.addEventListener("install", (event) => {
  event.waitUntil(
    storeCourse().catch(async (err) => {
      await caches.delete(cacheName);
      throw err;
    }),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((n) => n.startsWith(prefix) && n !== cacheName)
          .map((n) => caches.delete(n)),
      );
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("message", (event) => {
  if (!event.source?.url?.startsWith(scope)) return;
  if (event.data === "activate") event.waitUntil(self.skipWaiting());
  if ((event.data === "status" || event.data === "repair") && event.ports[0]) {
    event.waitUntil(
      (async () => {
        try {
          if (event.data === "repair") await storeCourse();
          event.ports[0].postMessage({
            ready: await intact(),
            revision,
            assets: files.length,
          });
        } catch {
          event.ports[0].postMessage({ ready: false });
        }
      })(),
    );
  }
});
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const u = new URL(req.url);
  if (!u.href.startsWith(scope)) return;
  u.hash = "";
  if (req.mode === "navigate") u.search = "";
  const key = u.href === scope ? mainDocument : u.href;
  if (!urls.includes(key)) return;
  event.respondWith(
    (async () => {
      const local = await caches
        .match(key, { cacheName, ignoreVary: true })
        .catch(() => null);
      if (!local) return fetch(req);
      const header = req.headers.get("Range");
      return header ? byteRange(local, header) : local;
    })(),
  );
});
