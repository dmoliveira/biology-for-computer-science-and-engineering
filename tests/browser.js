import { chromium, webkit } from "playwright";
import { preview } from "vite";
import { AxeBuilder } from "@axe-core/playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { modules, lessons, key } from "../src/study.js";
import { films } from "../src/films.js";
import { runLink } from "../src/trials.js";
import { labs } from "../src/labs.js";
const remote = process.env.SITE_URL;
const server = remote
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 4941 } });
const url = remote || server.resolvedUrls.local[0];
const browser = await (process.env.WEBKIT ? webkit : chromium).launch();
const ctx = await browser.newContext();
const page = await ctx.newPage();
page.setDefaultTimeout(30000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(r.status() + " " + r.url());
});
const go = async (path) => {
  await page.goto(url + "#" + path);
  await page.waitForFunction(
    (path) =>
      location.hash === "#" + path &&
      document.querySelector("main h1") &&
      !document.querySelector("main h1").textContent.includes("not found"),
    path,
  );
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done(true))),
      ),
  );
};
const study = () =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
const click = (s) => page.locator(s).first().click();
try {
  await go("learn");
  assert.equal(await page.locator("#catalog .card").count(), modules.length);
  await click("[data-part]");
  await page.keyboard.press("Escape");
  await click("[data-filter=Advanced]");
  assert.equal(
    await page.locator("#catalog .card").count(),
    modules.filter((m) => m.level === "Advanced").length,
  );
  await click('[data-list="1"]');
  await click("[data-save=structure]");
  assert.deepEqual((await study()).saved, ["structure"]);
  await page.keyboard.press("/");
  await page.fill("#query", "what makes something alive");
  await page.keyboard.press("Enter");
  await page.waitForSelector("#notes");
  await page.fill("#notes", "check <b> units & signs");
  await click("[data-save=life-1]");
  assert.deepEqual((await study()).saved, ["structure", "life-1"]);
  await click('[data-answer="0"]');
  assert.equal((await study()).reviews["life-1"].stage, 0);
  await click("[data-done]");
  await page.reload();
  assert.equal(await page.inputValue("#notes"), "check <b> units & signs");
  assert.deepEqual((await study()).done, ["life-1"]);
  await go("review");
  await click('[data-answer="1"]');
  await click("[data-next]");
  assert.equal((await study()).reviews["life-1"].stage, 1);
  await go("module/life");
  await click("[data-project]");
  await go("math/scale/1");
  await page.fill("#math-problem input", "1.2");
  await page.press("#math-problem input", "Enter");
  await page.waitForSelector("#math-problem .good");
  assert.equal((await study()).math.scale[0], 3);
  await go("progress");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    click("[data-export]"),
  ]);
  const bytes = readFileSync(await download.path()),
    before = await study();
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector("[data-import]");
  await page.evaluate(() => document.fonts.ready);
  await page.locator("[data-import]").scrollIntoViewIfNeeded();
  await (
    await Promise.all([
      page.waitForEvent("filechooser"),
      click("[data-import]"),
    ])
  )[0].setFiles({
    name: "bad.json",
    mimeType: "application/json",
    buffer: Buffer.from("{}"),
  });
  await page.waitForSelector("#toast:not(:empty)");
  assert.equal(await study(), null);
  await (
    await Promise.all([
      page.waitForEvent("filechooser"),
      click("[data-import]"),
    ])
  )[0].setFiles({
    name: "work.json",
    mimeType: "application/json",
    buffer: bytes,
  });
  await click("#restore");
  assert.deepEqual(await study(), before);
  await go("saved");
  assert.equal(await page.locator("main .book").count(), 2);
  assert.equal(await page.locator(".note b").count(), 0);
  console.log(
    "PASS search, decisions, due review, reload and portable progress",
  );
  const fresh = remote ? null : await browser.newPage();
  for (const id of Object.keys(labs)) {
    await go("lab/" + id);
    await page.waitForSelector("output");
    const first = page.locator(".controls input,.controls select").first();
    const old = await page.locator(".stage").innerHTML();
    if (id === "diffusion") await click("[data-step]");
    else if ((await first.evaluate((el) => el.tagName)) === "SELECT")
      await first.selectOption("1");
    else {
      const atEnd = await first.evaluate(
        (input) => Number(input.value) === Number(input.max),
      );
      await first.press(atEnd ? "Home" : "End");
    }
    assert((await page.locator(".stage").innerHTML()) !== old, id);
    await click("[data-record]");
    const record = (await study()).trials[id][0];
    const summary = await page.locator(".stage output").textContent();
    await click("[data-model-table]>summary");
    await page.waitForSelector("[data-model-table] tbody tr");
    await click("button[type=reset]");
    await click("[data-replay]");
    assert.equal(await page.locator(".stage output").textContent(), summary);
    if (!remote) {
      await fresh.goto(url + runLink(id, record));
      await fresh.waitForFunction(
        (title) => document.querySelector("main h1")?.textContent === title,
        labs[id].title,
      );
      assert.equal(
        await fresh.locator(".stage output").textContent(),
        summary,
        id,
      );
      assert.equal(
        await fresh.evaluate((k) => localStorage.getItem(k), key),
        null,
      );
    }
    if (id === "penguins" || id === "iris") {
      const [file] = await Promise.all([
        page.waitForEvent("download"),
        click("[data-csv]"),
      ]);
      const table = readFileSync(await file.path(), "utf8")
        .trim()
        .split("\r\n");
      const count = id === "penguins" ? 342 : 150;
      assert.equal(table.length, count + 1);
      assert.equal(
        await page.locator("[data-model-table] tbody tr").count(),
        count,
      );
    }
  }
  await fresh?.close();
  console.log("PASS all controls, tables, trial records and replay");
  for (const { name: id } of films) {
    await go("film/" + id);
    const ok = await page.locator("video").evaluate(async (v) => {
      if (!v.canPlayType("video/mp4")) return "unsupported";
      await v.play();
      await new Promise((resolve) =>
        v.addEventListener("timeupdate", resolve, { once: true }),
      );
      v.pause();
      return v.currentTime > 0 && v.duration >= 16 && v.textTracks.length === 1;
    });
    if (ok === "unsupported") console.warn("MP4 unsupported in this browser");
    else assert.equal(ok, true);
  }
  console.log("Checked films and caption tracks");
  if (!remote)
    for (const l of lessons) {
      await go("lesson/" + l.id);
      assert.equal(await page.locator("h1").textContent(), l.title);
      const buttons = page.locator(".quiz button");
      const index = (await buttons.allTextContents()).findIndex(
        (text) => text.slice(1).trim() === l.answer,
      );
      assert(index >= 0, l.id);
      await buttons.nth(index).click();
      await page.waitForSelector(".quiz .right");
      const correct = await page.locator("[data-apply]").evaluate((form, t) => {
        if (t.unit) {
          form.elements.number.value = String(t.value);
          form.requestSubmit();
        } else {
          const b = [...form.querySelectorAll("[data-option]")].find(
            (button) => button.textContent.slice(1).trim() === t.answer,
          );
          b?.click();
        }
        return (
          form.dataset.resolved === "true" && !!form.querySelector(".good")
        );
      }, l.task);
      assert.ok(correct, l.id + " application");
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        true,
        l.id + " overflows",
      );
    }
  if (!remote) {
    const attempts = (await study()).attempts;
    assert.ok(
      lessons.every(
        (l) => attempts[l.id]?.solved > 0 && attempts[l.id].hits > 0,
      ),
    );
    console.log("PASS concept and application in every lesson");
  }
  console.log("Checking layout and accessibility");
  for (const width of [320, 390, 800, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "learn",
      "module/structure",
      "lesson/cells-1",
      "labs",
      "workshops",
      "workshop/penguins",
      "lab/contacts",
      "lab/diffusion",
      "lab/penguins",
      "lab/iris",
      "lab/osmosis",
      "lesson/phylogeny-4",
      "case/7",
      "case/8",
      "lab/pixels",
      "progress",
      "saved",
      "community",
      "plan",
      "glossary",
      "atlas/leaf",
      "cell/route",
      "cell?view=2d",
      "cell/route?view=2d",
      "math",
      "math/percent/3",
      "practice",
      "practice/mixed/plants",
      "scenarios",
      "scenario/plants-4",
      "practice/scenarios/life",
      "projects",
      "project/data",
      "portfolio",
      "portfolio/preview",
      "code",
      "code/ecology",
      "case/6",
      "labs/films",
    ]) {
      await go(path);
      if (path === "cell/route")
        await page.waitForSelector(".anatomy.interactive,.anatomy.flat");
      if (path === "workshop/penguins") {
        await page.click(".workshop-key summary");
        await page.waitForSelector(".model-check figure");
      }
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      );
      if (extra > 1) errors.push(path + " at " + width + " overflows " + extra);
      if (width === 1280 && !remote) {
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        for (const v of results.violations)
          errors.push([path, v.id, v.nodes.map((n) => n.target).slice(0, 3)]);
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log("PASS", url, modules.length, "modules");
} finally {
  await browser.close();
  await server?.close();
}
