import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readSurvey } from "../src/experiments.js";
import { courseURL } from "../src/workbook.js";
import {
  workshopPair,
  workshopLink,
  workshopIds,
  workshops,
  studentBook,
  teachingBook,
} from "../src/workshop-data.js";
import { replay } from "../src/trials.js";

export async function checkWorkshops(page, url, file) {
  await page.goto(url + "#labs");
  await page.click('main a[href="#workshops"]');
  await page.waitForSelector(".workshop-tile");
  assert.equal(await page.locator(".workshop-tile").count(), 20);
  const prediction =
    "Water loss will fall.\n</textarea><b>Private workshop thought</b>";
  const input = "[data-response=prediction]";
  await page.click('a[href="#workshop/leaf"]');
  await page.fill(input, prediction);
  await page.click('[data-preset="1"]');
  await page.waitForSelector("#model-summary");
  assert.equal(
    new URL(page.url()).hash,
    workshopLink("leaf", workshopPair("leaf")[1]),
  );
  assert.match(await page.innerText("#model-summary"), /Water 1\.25/);
  await page.locator(".crumb").first().click();
  assert.equal(await page.inputValue(input), prediction);
  assert.equal(await page.locator(".response-line b").count(), 0);
  await page.fill("[data-response=trialB]", "Water 1.25");
  await page.click("[data-close-workshop]");
  await page.reload();
  assert.match(await page.innerText("[data-close-workshop]"), /Undo/);
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.copiedWorksheet = text;
        },
      },
    });
  });
  await page.click("[data-copy-workshop]");
  assert.equal(
    await page.evaluate(() => window.copiedWorksheet),
    courseURL + "#workshop/leaf",
  );
  const report = await file("[data-export-workshop]");
  assert.match(report, /Private workshop thought/);
  assert.match(report, /Water 1\.25/);
  assert.doesNotMatch(
    report,
    /function stored|My water budget|Private observation/,
  );
  await page.emulateMedia({ media: "print" });
  await page.waitForSelector(".response-line .print-draft");
  assert.equal(
    await page.locator(".response-line .print-draft").first().textContent(),
    prediction,
  );
  assert.equal(await page.locator(input).isVisible(), false);
  await page.emulateMedia({ media: "screen" });
  await page.goto(url + "#saved");
  await page.waitForSelector('#worksheets a[href="#workshop/leaf"]');
  assert.match(await file("[data-journal]"), /Private workshop thought/);
  await page.goto(url + "#progress");
  await page.waitForSelector('main a[href="#workshops"]');
  assert.match(
    await page.innerText('main a[href="#workshops"]'),
    /1 \/ 20 workshops/,
  );
  const saved = JSON.parse(await file("[data-export]"));
  assert.equal(saved.workshops.leaf.prediction, prediction);
  assert.equal(saved.workshops.leaf.done, true);
  await page.setViewportSize({ width: 320, height: 820 });
  const data = readSurvey(readFileSync("public/data/penguins.csv", "utf8"));
  for (const [i, id] of workshopIds.entries()) {
    await page.goto(url + "#workshop/" + id);
    await page.waitForFunction(
      (t) => document.querySelector("main h1")?.textContent === t,
      workshops[id].title,
    );
    const presets = workshopPair(id);
    assert.deepEqual(
      await page
        .locator("[data-preset]")
        .evaluateAll((list) => list.map((a) => a.hash)),
      presets.map((t) => workshopLink(id, t)),
    );
    assert.deepEqual(
      await page
        .locator(".print-links a")
        .evaluateAll((list) => list.map((a) => a.getAttribute("href"))),
      [studentBook, teachingBook].map((path) => path + "#page=" + (i + 2)),
    );
    await page.click(".workshop-key summary");
    await page.waitForSelector(".model-check figure");
    assert.deepEqual(
      await page.locator(".model-check figure p").allTextContents(),
      presets.map((t) => replay(id, t, data)[1]),
      id,
    );
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      id,
    );
    assert.equal(await page.locator(".model-check svg").count(), 2);
  }
  await page.reload();
  console.log(
    "PASS all 20 workshop comparisons, response privacy, print and exports",
  );
}
