// Walk the public catalog and actual links in a disposable phone-sized profile.
// Keep WebGL out of the crawl. The interactive renderer has its own end-to-end test.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";
import { searchCourse } from "../src/search.js";
import { methodIds, problemsPerMethod } from "../src/methods.js";
import { modules } from "../src/study.js";
const remote = process.env.SITE_URL;
const server = remote
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 4983 } });
const url = remote || server.resolvedUrls.local[0];
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({
    viewport: { width: 320, height: 750 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === "webgl2" ? null : original.call(this, kind, ...args);
    };
  });
  await page.goto(url + "#learn");
  await page.waitForSelector("#catalog .card");
  await page.evaluate(() => document.fonts.ready);
  const paths = new Set([
    "learn",
    "review",
    "portfolio/preview",
    ...["nucleus", "er", "golgi", "mitochondrion", "vesicle", "membrane"].map(
      (id) => "cell/" + id + "?view=2d",
    ),
    ...searchCourse("").map((e) => e.url),
  ]);
  for (const m of modules)
    for (const mode of ["mixed", "quiz", "apply", "cards", "scenarios"])
      paths.add("practice/" + mode + "/" + m.id);
  for (const id of methodIds)
    for (let i = 1; i <= problemsPerMethod; i++)
      paths.add("math/" + id + "/" + i);
  let checked = 0;
  const queue = [...paths];
  while (queue.length) {
    const batch = queue.splice(0, 30);
    const result = await page.evaluate(async (batch) => {
      const issues = [],
        links = new Set();
      for (const path of batch) {
        const next = "#" + path;
        if (location.hash !== next) {
          // Exercise the app's real hashchange handler, without adding hundreds
          // of entries to the session history.
          const oldURL = location.href;
          history.replaceState(null, "", next);
          if (location.hash !== next)
            throw Error("Navigation was throttled at " + path);
          window.dispatchEvent(
            new HashChangeEvent("hashchange", {
              oldURL,
              newURL: location.href,
            }),
          );
        }
        if (path.startsWith("lab/"))
          await new Promise((resolve) => requestAnimationFrame(resolve));
        const h = document.querySelector("main h1");
        if (!h || !h.textContent.trim() || /Page not found/.test(h.textContent))
          issues.push([path, "missing heading"]);
        const extra = document.documentElement.scrollWidth - innerWidth;
        if (extra > 1) issues.push([path, "overflow", extra]);
        if (
          /\b(?:undefined|NaN)\b/.test(
            document
              .querySelector("main")
              .innerText.replaceAll("“undefined”", ""),
          ) &&
          !path.match(/^(code|math)/)
        )
          issues.push([path, "unexpected output"]);
        const ids = [...document.querySelectorAll("main [id]")].map(
          (n) => n.id,
        );
        if (new Set(ids).size !== ids.length)
          issues.push([
            path,
            "duplicate ID",
            ids.filter((s, i) => ids.indexOf(s) !== i),
          ]);
        for (const a of document.querySelectorAll(
          'main a[href^="#"], footer a[href^="#"], header a[href^="#"]',
        )) {
          const t = a.getAttribute("href").slice(1);
          if (t && t !== "main") links.add(t);
        }
      }
      return { issues, links: [...links] };
    }, batch);
    errors.push(...result.issues);
    for (const path of result.links)
      if (!paths.has(path)) {
        paths.add(path);
        queue.push(path);
      }
    checked += batch.length;
    if (checked % 150 === 0) console.log("Checked", checked, "of", paths.size);
    assert.ok(paths.size < 1400, "unexpected number of routes");
  }
  console.log("Checked", checked, "distinct internal routes at 320 px");
  assert.deepEqual(errors, []);
  await page.goto(url + "#scenarios");
  await page.click(".scenario-jump summary");
  await page.click('[data-jump="scenarios-motion"]');
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    "scenarios-motion",
  );
  assert.equal(await page.locator("#scenarios-motion a").count(), 6);
  const other = await ctx.newPage();
  await other.goto(url + "#saved");
  await other.waitForSelector("main h1");
  await page.goto(url + "#lesson/life-3");
  await page.click("[data-save=life-3]");
  await page.fill("#notes", "test note across tabs");
  await other.waitForFunction(() =>
    document.querySelector("main").innerText.includes("test note across tabs"),
  );
  assert.ok((await other.locator('a[href="#lesson/life-3"]').count()) >= 2);
  await other.click("[data-save=life-3]");
  await page.waitForSelector('[data-save=life-3][aria-pressed="false"]');
  await page.fill("#notes", "updated across tabs");
  await other.waitForFunction(() =>
    document.querySelector("main").innerText.includes("updated across tabs"),
  );
  assert.equal(await other.locator('a[href="#lesson/life-3"]').count(), 1);
  console.log("PASS notes and bookmark edits across tabs");
} finally {
  await browser.close();
  await server?.close();
}
