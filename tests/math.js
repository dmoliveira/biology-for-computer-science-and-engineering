import assert from "node:assert/strict";
import { key } from "../src/study.js";
import {
  methodIds,
  methods,
  problemsPerMethod,
  methodTotal,
} from "../src/methods.js";
import { mathProblem } from "../src/math-problems.js";
import { mathStats } from "../src/math-state.js";

export async function checkMath(page, url) {
  const state = () =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const exercise = page.locator("#math-problem");
  const value = exercise.locator("input");
  await page.goto(url + "#lesson/life-6");
  await page.click(".math-tip summary");
  await page.click('.math-tip a[href="#math/scale"]');
  await value.waitFor();
  assert.equal(
    await exercise.locator("h2").innerText(),
    mathProblem("scale", 0).prompt,
  );
  await value.fill("12 bananas");
  await value.press("Enter");
  await page.waitForSelector("#math-problem .feedback");
  assert.equal(mathStats(await state()).revisit, 0);
  await value.fill("12");
  await value.press("Enter");
  await page.waitForSelector("#math-problem .retry");
  assert.equal(mathStats(await state()).revisit, 1);
  await value.fill("1,2");
  await value.press("Enter");
  await page.waitForSelector("#math-problem .good");
  assert.equal((await state()).math.scale[0], 2);
  await page.click("#math-problem .actions button");
  assert.equal(new URL(page.url()).hash, "#math/scale/2");
  await page.click("[data-math-answer]");
  assert.equal((await state()).math.scale[1], 1);
  await page.click("#math-problem .actions button");
  assert.ok(await value.isEnabled());
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.copiedProblem = text;
        },
      },
    });
  });
  await page.click("[data-math-link]");
  assert.equal(
    await page.evaluate(() => window.copiedProblem),
    new URL("./", url).href + "#math/scale/2",
  );
  await page.reload();
  await value.waitFor();
  assert.equal(
    await exercise.locator("h2").innerText(),
    mathProblem("scale", 1).prompt,
  );
  await page.setViewportSize({ width: 320, height: 810 });
  for (const id of methodIds) {
    if (process.env.SITE_URL && !["scale", "chance", "errors"].includes(id))
      continue;
    await page.goto(url + "#math/" + id);
    await page.waitForFunction(
      (title) =>
        document.querySelector(".math-guide h1")?.textContent === title,
      methods[id].title,
    );
    const prompts = Array.from({ length: problemsPerMethod }, (_, i) =>
      mathProblem(id, i),
    );
    const failures = await page.evaluate((items) => {
      const errors = [];
      const $ = (s) => document.querySelector("#math-drill " + s);
      for (const [i, q] of items.entries()) {
        $('.math-picker [data-math-index="' + i + '"]').click();
        if ($("h2").textContent !== q.prompt) errors.push("prompt " + i);
        const form = $("form");
        form.elements.result.value = String(q.value);
        form.requestSubmit();
        if (!$(".feedback.good")?.textContent.includes(q.steps))
          errors.push("answer " + i);
        if (document.documentElement.scrollWidth > innerWidth + 1)
          errors.push("layout " + i);
      }
      return errors;
    }, prompts);
    assert.deepEqual(failures, [], id);
    assert.equal(mathStats(await state(), id).solved, problemsPerMethod, id);
  }
  const total = process.env.SITE_URL ? 3 * problemsPerMethod : methodTotal;
  assert.equal(mathStats(await state()).solved, total);
  assert.equal(mathStats(await state()).first, total - 2);
  await page.goto(url + "#progress");
  await page.waitForSelector(".dash-review");
  assert.match(
    await page.innerText(".dash-review"),
    new RegExp("Math toolkit · " + total + " / " + methodTotal),
  );
  await page.goto(url + "#math");
  await page.waitForSelector(".math-overview");
  assert.equal(await page.locator(".math-card").count(), methodIds.length);
  assert.equal(
    await page.innerText(".math-counter strong"),
    total + " / " + methodTotal,
  );
  await page.setViewportSize({ width: 1280, height: 900 });
  console.log(
    "PASS problem links, decimal commas, reveal, retry, progress and",
    total,
    "small-screen solutions",
  );
}
