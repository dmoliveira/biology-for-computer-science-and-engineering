import { checkPortfolio } from "./portfolio.js";
import { checkScenarios } from "./scenarios.js";
import { checkWorkshops } from "./workshops.js";
import { checkMath } from "./math.js";
import { checkCell } from "./cell.js";
import { checkNavigation } from "./flows.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium, webkit } from "playwright";
import { preview } from "vite";
import { modules, key } from "../src/study.js";
import { challenges, functionText } from "../src/challenges.js";
const remote = process.env.SITE_URL;
const server = remote
  ? null
  : await preview({ preview: { host: "127.0.0.1", port: 4971 } });
const url = remote || server.resolvedUrls.local[0];
const browser = await (process.env.WEBKIT ? webkit : chromium).launch();
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
  const state = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
  const file = async (selector) => {
    const [f] = await Promise.all([
      page.waitForEvent("download"),
      page.click(selector),
    ]);
    return readFileSync(await f.path(), "utf-8");
  };
  await page.goto(url + "#code");
  await page.locator(".challenge-item").first().waitFor();
  assert.equal(await page.locator(".challenge-item").count(), modules.length);
  for (const m of modules) {
    const c = challenges[m.id];
    if (remote && m.number !== 1 && m.number < 18) continue;
    await page.goto(url + "#code/" + m.id);
    await page.waitForFunction(
      (t) => document.querySelector("h1")?.textContent === t,
      c.title,
    );
    assert.equal(await page.inputValue("#source"), functionText(c), m.id);
    if (m.id === "life") {
      await page.fill("#source", "function stored(");
      await page.click("[data-run-code]");
      await page.waitForSelector("#code-result.fail");
      const diagnostic = await page.innerText("#code-result");
      console.log("Expected syntax diagnostic", diagnostic);
      assert.match(diagnostic, /SyntaxError/);
      await page.fill("#source", "function stored(){while(true){}}");
      await page.press("#source", "Control+Enter");
      await page.waitForSelector("#code-result.fail");
      assert.match(await page.innerText("#code-result"), /Time limit/);
      await page.fill("#source", "function stored(){return 0}");
      await page.click("[data-run-code]");
      await page.waitForSelector("#code-result.fail");
      assert.equal(await page.locator(".case-list .fail").count(), 3);
    }
    await page.fill("#source", functionText(c, true));
    await page.click("[data-run-code]");
    await page.waitForFunction(() =>
      document.querySelector("#code-result")?.matches(".pass,.fail"),
    );
    assert.equal(
      await page.locator(".case-list .pass").count(),
      4,
      c.title + " " + (await page.innerText("#code-result")),
    );
    assert.equal((await state()).programs[m.id].passed, true);
  }
  await page.goto(url + "#code/imaging");
  await page.waitForFunction(
    (t) => document.querySelector("h1")?.textContent === t,
    challenges.imaging.title,
  );
  await page.reload();
  await page.waitForSelector("#source");
  assert.equal(
    await page.inputValue("#source"),
    functionText(challenges.imaging, true),
  );
  assert.equal(
    await file("[data-code-file]"),
    functionText(challenges.imaging, true),
  );
  await page.click("[data-starter]");
  assert.equal(
    await page.inputValue("#source"),
    functionText(challenges.imaging),
  );
  await page.click("[data-starter]");
  assert.equal(
    await page.inputValue("#source"),
    functionText(challenges.imaging, true),
  );
  console.log("PASS editor, sandbox limits, tests and local drafts", url);
  await page.goto(url + "#project/plants");
  await page.fill("#draft", "My water budget\n</textarea><b>as text</b>");
  await page.locator("[data-mark]").nth(0).selectOption("2");
  for (const [i, score] of [
    [1, "1"],
    [2, "0"],
    [3, "2"],
  ])
    await page.locator("[data-mark]").nth(i).selectOption(score);
  assert.equal(await page.innerText("#score-total"), "5 / 8 points");
  await page.click(".project-steps a");
  await page.click("[data-record]");
  await page.click(".crumb");
  await page.waitForSelector("#draft");
  assert.equal(await page.locator(".trial-link").count(), 1);
  assert.equal(await page.locator(".report-writing b").count(), 0);
  assert.match(await page.inputValue("#draft"), /water budget/);
  await page.click("[data-project]");
  const report = await file("[data-report]");
  assert.match(report, /My water budget/);
  assert.match(report, /5 \/ 8 points/);
  assert.match(report, /#lab\/leaf\?run=1,/);
  assert.doesNotMatch(report, /function stored/);
  await page.emulateMedia({ media: "print" });
  await page.waitForSelector(".print-draft");
  assert.equal(await page.locator("#draft").isVisible(), false);
  await page.emulateMedia({ media: "screen" });
  await page.goto(url + "#projects");
  const journal = await file("[data-journal]");
  assert.match(journal, /My water budget/);
  assert.match(journal, /function stored/);
  assert.match(journal, /\[x\] \[Balance a leaf budget/);
  await checkPortfolio(page, url, file);
  await checkNavigation(page, url);
  await checkWorkshops(page, url, file);
  await checkScenarios(page, url, file);
  await checkMath(page, url);
  await checkCell(page, url);
  // A long key repeat should leave the final item visible and linked.
  await page.goto(url + "#atlas/leaf");
  await page.waitForSelector('.pin-map [data-pin="1"]');
  await page.evaluate(() => {
    for (let i = 0; i < 134; i++)
      document.querySelector('.pin-map [data-pin="' + (i % 2) + '"]').click();
  });
  await page.waitForFunction(() => location.hash === "#atlas/leaf/2");
  assert.equal(
    await page.getAttribute('.pin-map [data-pin="1"]', "aria-pressed"),
    "true",
  );
  await page.evaluate(() => {
    for (let i = 0; i < 60; i++)
      document
        .querySelector('.pin-map [data-pin="' + (1 - (i % 2)) + '"]')
        .click();
    location.hash = "#labs";
  });
  await page.waitForSelector(".media-library");
  assert.equal(new URL(page.url()).hash, "#labs");
  assert.deepEqual(errors, []);
  console.log(
    "PASS project reports, saved lab evidence, print view and journal",
    url,
  );
} finally {
  await browser.close();
  await server?.close();
}
