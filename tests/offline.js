import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { once } from "node:events";
import { createServer } from "node:http";
import { chromium, webkit } from "playwright";
import { studentBook, teachingBook } from "../src/workshop-data.js";
import { key } from "../src/study.js";
import { challenges, functionText } from "../src/challenges.js";
const remote = process.env.SITE_URL;
const base = "/biology-for-computer-science-and-engineering/";
const engine = process.env.WEBKIT ? webkit : chromium;
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".mp3": "audio/mpeg",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt",
  ".csv": "text/csv",
  ".pdf": "application/pdf",
};
test(
  "Install, reload offline under a Pages subpath, seek media, run code and remove just this course",
  { timeout: remote ? 780000 : 240000 },
  async (t) => {
    const dist = new URL("../dist/", import.meta.url);
    const paths = readdirSync(dist, { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => join(f.parentPath, f.name));
    const assets = new Map(
      paths.map((path) => [
        base + relative(fileURLToPath(dist), path).split(sep).join("/"),
        path,
      ]),
    );
    let url = remote,
      incomplete = !remote,
      requests = [],
      version = 1,
      server;
    if (!remote) {
      server = createServer((req, res) => {
        const path = new URL(req.url, "http://localhost").pathname;
        const asset = assets.get(path === base ? base + "index.html" : path);
        if (!asset) {
          res.writeHead(404).end();
          return;
        }
        requests.push(path);
        let body = readFileSync(asset);
        // Simulate an edge returning a successful but stale or corrupt resource.
        if (incomplete && asset.endsWith("penguins.csv"))
          body = Buffer.from("Invalid edition");
        if (version === 2 && asset.endsWith("offline-worker.js"))
          body = Buffer.from(
            body
              .toString()
              .replace(/const revision=.*?;/, 'const revision="release-two";'),
          );
        res.writeHead(200, {
          "Content-Type": types[extname(asset)] || "text/plain",
          "Cache-Control": "no-store",
        });
        res.end(body);
      });
      server.listen(0, "127.0.0.1");
      await once(server, "listening");
      url = "http://127.0.0.1:" + server.address().port + base;
      t.after(() => server.close());
    }
    const browser = await engine.launch();
    t.after(async () => await browser.close());
    const ctx = await browser.newContext();
    const page = await ctx.newPage();
    const issues = [];
    if (remote) {
      const start = Date.now();
      let completed = 0;
      ctx.on("requestfinished", (req) => {
        if (req.serviceWorker() && ++completed % 15 === 0)
          console.log(
            "Fetched",
            completed,
            "worker resources in",
            Math.round((Date.now() - start) / 1000),
            "seconds",
          );
      });
      ctx.on("requestfailed", (req) =>
        console.log(
          "Failed",
          new URL(req.url()).pathname,
          req.failure()?.errorText,
        ),
      );
    }
    page.on("pageerror", (e) => issues.push(e.message));
    page.setDefaultTimeout(30000);
    const action = (s) => '[data-offline="' + s + '"]';
    const wait = async (s) => {
      await page
        .waitForSelector(action(s), { timeout: remote ? 610000 : 45000 })
        .catch(async (e) => {
          throw Error(
            e.message + " · " + (await page.locator("#offline").innerText()),
          );
        });
    };
    const initial = await page.goto(url + "#lesson/life-2");
    assert.equal(initial.status(), 200);
    await page.fill("#notes", "private offline note");
    assert.equal(
      await page.evaluate(
        async () =>
          !!(await navigator.serviceWorker.getRegistration(location.href)),
      ),
      false,
    );
    await page.evaluate(() =>
      caches.open("unrelated-project").then(() => true),
    );
    await page.goto(url + "#progress");
    await wait("install");
    await page.evaluate(() => {
      window.latestProgress = [];
      navigator.serviceWorker.addEventListener("message", (e) => {
        if (e.data?.type === "lifestack:progress")
          window.latestProgress.push(e.data);
      });
    });
    await page.click(action("install"));
    if (!remote) {
      await wait("retry");
      const partial = await page.evaluate(async () => {
        const name = (await caches.keys()).find((n) =>
          n.startsWith("lifestack:"),
        );
        return (await (await caches.open(name)).keys()).map((r) => r.url);
      });
      assert.equal(partial.length, assets.size - 2);
      assert.ok(!partial.some((url) => url.endsWith("/penguins.csv")));
      await page.click(action("retry"));
      await wait("install");
      assert.match(await page.innerText("#offline"), /Resume download/);
      requests = [];
      incomplete = false;
      await page.click(action("install"));
    }
    await wait("remove");
    const reported = await page.evaluate(() => window.latestProgress);
    assert.ok(reported.length > 1);
    assert.equal(reported.at(-1).count, reported.at(-1).total);
    if (!remote) {
      assert.equal(reported.at(-1).reused, assets.size - 2);
      assert.deepEqual(
        requests.filter((p) => !p.endsWith("/offline-worker.js")),
        [base + "data/penguins.csv"],
      );
      console.log(
        "PASS wrong bytes rejected and only the missing asset requested on resume",
      );
    }
    assert.match(await page.innerText("#offline"), /Ready offline/);
    await page.waitForFunction(() => !!navigator.serviceWorker.controller);
    const stored = await page.evaluate(async () => {
      const name = (await caches.keys()).find((s) =>
        s.startsWith("lifestack:"),
      );
      const list = await (await caches.open(name)).keys();
      return { name, list: list.map((req) => req.url) };
    });
    const scope = new URL("./", url).href;
    assert.ok(stored.name.startsWith("lifestack:" + scope + ":"));
    assert.ok(stored.list.length > 60);
    if (!remote) assert.equal(stored.list.length, assets.size - 1);
    assert.ok(
      stored.list.every(
        (item) =>
          item.startsWith(scope) && !item.includes("?") && !item.includes("#"),
      ),
    );
    assert.ok(stored.list.some((item) => item.endsWith(".wasm")));
    console.log("Saved", stored.list.length, "local resources in", url);
    await ctx.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await wait("remove");
    await page.goto(url + "#lesson/life-2");
    assert.equal(await page.inputValue("#notes"), "private offline note");
    await page.fill("#notes", "available while offline");
    await page.goto(url + "#lab/penguins");
    await page.waitForSelector("#model-summary");
    assert.match(await page.innerText("#model-summary"), /342/);
    await page.goto(url + "#lesson/inference-3");
    await page.click("#activity");
    await page.waitForSelector(".lab-solution");
    assert.match(await page.innerText(".intro p"), /false alarms/);
    await page.waitForSelector("#model-summary");
    assert.match(
      await page.innerText("#model-summary"),
      /44 hits · 6 misses · 2 false alarms/,
    );
    await page.click("[data-model-table] summary");
    await page.waitForSelector("[data-model-table] tbody tr");
    assert.equal(
      await page.locator("[data-model-table] tbody tr").count(),
      150,
    );
    await page.goto(url + "#lab/clock");
    await page.waitForSelector("#model-summary");
    assert.match(
      await page.innerText("#model-summary"),
      /Day 7 · 23:00 · 7 h early/,
    );
    await page.goto(url + "#workshop/penguins");
    await page.fill("[data-response=prediction]", "An offline comparison");
    await page.click(".workshop-key summary");
    await page.waitForSelector(".model-check figure");
    assert.match(await page.innerText(".model-check"), /151 of 152/);
    for (const file of [studentBook, teachingBook]) {
      const details = await page.evaluate(async (path) => {
        const r = await fetch(path);
        const data = await r.arrayBuffer();
        return [
          r.status,
          r.headers.get("Content-Type").split(";")[0],
          data.byteLength,
          new TextDecoder().decode(data.slice(0, 5)),
        ];
      }, file);
      assert.deepEqual(details, [
        200,
        "application/pdf",
        readFileSync(new URL(file, dist)).length,
        "%PDF-",
      ]);
    }
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(
      await page.inputValue("[data-response=prediction]"),
      "An offline comparison",
    );
    await page.goto(url + "#portfolio");
    await page.selectOption("#year-3", "data");
    await page.fill("#evidence-data", "Held out two islands for comparison.");
    await page.click('.selection a[href="#portfolio/preview"]');
    await page.waitForSelector(".portfolio-paper");
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.match(await page.innerText(".portfolio-paper"), /two islands/);
    assert.doesNotMatch(
      await page.inputValue(".markdown-file textarea"),
      /private offline note|An offline comparison/,
    );
    await page.goto(url + "#code/senses");
    await page.fill("#source", functionText(challenges.senses, true));
    await page.click("[data-run-code]");
    await page.waitForSelector("#code-result.pass,#code-result.fail");
    assert.match(await page.innerText("#code-result"), /4 \/ 4 passed/);
    await page.goto(url + "#scenario/energy-6");
    await page.click('[data-decision="0"]');
    await page.waitForSelector(".dilemma .good");
    await page.goto(url + "#math/steps/2");
    await page.fill("#math-problem input", "-1");
    await page.press("#math-problem input", "Enter");
    await page.waitForSelector("#math-problem .good");
    const supportsGL = await page.evaluate(() => {
      const gl = document.createElement("canvas").getContext("webgl2");
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      return !!gl;
    });
    await page.goto(url + "#cell/er");
    await page.waitForSelector(
      supportsGL ? ".anatomy.interactive" : ".anatomy.flat",
    );
    await page.waitForSelector('[data-piece="er"][aria-pressed="true"]');
    if (supportsGL) await page.waitForSelector(".part-marker");
    await page.goto(url + "#cell/route?view=2d");
    await page.waitForSelector(".anatomy.flat .cargo-pin");
    await page.click('[data-tour-step="1"]');
    assert.equal(await page.innerText(".cargo-pin"), "2");
    await page.goto(url + "#atlas/eye");
    await page.waitForFunction(
      () => document.querySelector(".pin-map img")?.naturalWidth > 0,
    );
    for (const name of ["iris", "driftclock"]) {
      await page.goto(url + "#film/" + name);
      await page.waitForSelector(".player");
      await page.click(".player summary");
      assert.ok(await page.locator(".player audio").isVisible());
      const file = await page.locator(".player video").getAttribute("src");
      assert.ok(stored.list.includes(new URL(file, scope).href));
    }
    await page.goto(url + "#film/stripe");
    await page.waitForSelector("video");
    for (const ext of ["mp3", "mp4"]) {
      const file = "films/stripe." + ext;
      const found = await page.evaluate(async (file) => {
        const r = await fetch(file, { headers: { Range: "bytes=50-65" } });
        return [
          r.status,
          r.headers.get("Content-Range"),
          Array.from(new Uint8Array(await r.arrayBuffer())),
        ];
      }, file);
      const bytes = readFileSync(new URL(file, dist));
      assert.deepEqual(found, [
        206,
        "bytes 50-65/" + bytes.length,
        [...bytes.subarray(50, 66)],
      ]);
    }
    for (const tag of ["video", "audio"]) {
      if (tag === "audio") await page.click(".player summary");
      const result = await page.locator(tag).evaluate(async (el) => {
        if (
          !el.canPlayType(el.tagName === "VIDEO" ? "video/mp4" : "audio/mpeg")
        )
          return "unsupported";
        el.muted = true;
        await el.play();
        const seeked = new Promise((done) =>
          el.addEventListener("seeked", () => done(true), { once: true }),
        );
        el.currentTime = 13;
        await seeked;
        el.pause();
        return el.currentTime >= 12 && el.duration >= 31;
      });
      if (result === "unsupported")
        console.warn("Unsupported media format", tag);
      else assert.equal(result, true);
    }
    console.log(
      "PASS offline lesson edits, study diagrams, real data, JS interpreter and media",
    );
    await ctx.setOffline(false);
    await page.goto(url + "#progress");
    await wait("check");
    if (!remote) {
      version = 2;
      await page.click(action("check"));
      await wait("activate");
      // The waiting and active panels both offer "remove". Wait for the
      // actual reload and the new edition’s ready controls before inspecting it.
      await Promise.all([
        page.waitForEvent("domcontentloaded"),
        page.click(action("activate")),
      ]);
      await wait("check");
      await wait("remove");
      assert.ok(
        await page.evaluate(async () =>
          (await caches.keys()).some((n) => n.endsWith(":release-two")),
        ),
      );
      assert.ok(
        !(await page.evaluate(() => caches.keys())).includes(stored.name),
      );
      console.log("PASS new edition activated and previous cache retired");
      await page.evaluate(async () => {
        const name = (await caches.keys()).find((s) =>
          s.startsWith("lifestack:"),
        );
        await (await caches.open(name)).delete("./data/penguins.csv");
      });
      await page.reload();
      await wait("repair");
      await page.click(action("repair"));
      await wait("check");
      await wait("remove");
      assert.match(await page.innerText("#offline"), /Ready offline/);
    }
    await page.click(action("remove"));
    await wait("install");
    assert.deepEqual(await page.evaluate(() => caches.keys()), [
      "unrelated-project",
    ]);
    assert.equal(
      await page.evaluate(
        (k) => JSON.parse(localStorage.getItem(k)).notes["life-2"],
        key,
      ),
      "available while offline",
    );
    assert.deepEqual(issues, []);
  },
);
