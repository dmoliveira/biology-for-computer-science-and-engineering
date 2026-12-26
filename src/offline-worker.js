// scripts/offline.js prepends the asset manifest, build revision and byteRange.
const scope = self.registration.scope;
const prefix = "lifestack:" + scope + ":";
const cacheName = prefix + revision;
const urls = files.map((name) => new URL(name, scope).href);
const mainDocument = new URL("index.html", scope).href;
// Accept a resource only when its bytes match this exact release. Completed
// files remain reusable after interruption. The browser activates the new
// worker only when all files have passed. A prior release keeps its own cache.
async function matchesFile(response, index) {
  if (!response || response.status !== 200) return false;
  const data = await response.clone().arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", data);
  return (
    btoa(String.fromCharCode(...new Uint8Array(digest))) === checksums[index]
  );
}
async function download(index, retry) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 120000);
  try {
    const url = urls[index] + (retry ? "?edition=" + revision : "");
    const response = await fetch(url, {
      credentials: "omit",
      cache: retry ? "reload" : "force-cache",
      signal: controller.signal,
    });
    if (!(await matchesFile(response, index)))
      throw Error("Unexpected contents");
    return response;
  } finally {
    clearTimeout(timer);
  }
}
async function progress(count, reused) {
  const windows = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });
  for (const client of windows)
    if (client.url.startsWith(scope))
      client.postMessage({
        type: "lifestack:progress",
        revision,
        count,
        total: urls.length,
        reused,
      });
}
async function storeCourse() {
  const cache = await caches.open(cacheName);
  const otherNames = (await caches.keys()).filter(
    (name) => name.startsWith(prefix) && name !== cacheName,
  );
  const sources = [
    cache,
    ...(await Promise.all(otherNames.map((n) => caches.open(n)))),
  ];
  let cursor = 0,
    completed = 0,
    reused = 0;
  const failures = [];
  async function save(index) {
    const url = urls[index];
    for (const from of sources) {
      const stored = await from.match(url, { ignoreVary: true });
      if (await matchesFile(stored, index)) {
        if (from !== cache) await cache.put(url, stored);
        reused++;
        return;
      }
      if (stored && from === cache)
        await cache.delete(url, { ignoreVary: true });
    }
    const response = await download(index, false).catch(() =>
      download(index, true),
    );
    await cache.put(url, response);
  }
  async function next() {
    while (cursor < urls.length) {
      const index = cursor++;
      try {
        await save(index);
        completed++;
        if (completed % 3 === 0 || completed === urls.length)
          await progress(completed, reused).catch(() => {});
      } catch {
        failures.push(files[index]);
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, next));
  if (failures.length)
    throw Error("Course files unavailable: " + failures.join(", "));
}
async function intact() {
  if (!(await caches.has(cacheName))) return false;
  const cache = await caches.open(cacheName);
  const keys = new Set((await cache.keys()).map((r) => r.url));
  return urls.every((url) => keys.has(url));
}
self.addEventListener("install", (event) => {
  event.waitUntil(storeCourse());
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
