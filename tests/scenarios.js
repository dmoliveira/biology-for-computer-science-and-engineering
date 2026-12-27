import assert from "node:assert/strict";
import { key, fresh } from "../src/study.js";
import { scenarios } from "../src/scenario-data.js";

export async function checkScenarios(page, url, file) {
  const state = () =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  const previous = await state();
  const set = async (value) => {
    await page.evaluate(
      ([k, v]) => localStorage.setItem(k, JSON.stringify(v)),
      [key, value],
    );
    await page.reload();
  };
  const trial = fresh();
  trial.reviews["life-1"] = { stage: 1, due: 0, scenario: true };
  await set(trial);
  await page.goto(url + "#review");
  await page.waitForSelector("[data-scheduled]");
  await page.click('[data-decision="1"]');
  assert.equal((await state()).reviews["life-1"].scenario, true);
  await page.click('[data-decision="0"]');
  await page.click("[data-next]");
  assert.match(await page.innerText("main"), /caught up/);
  assert.equal((await state()).reviews["life-1"].scenario, undefined);
  await page.goto(url + "#scenarios/again");
  assert.equal(await page.locator(".scenario-jump").count(), 0);
  await page.waitForSelector(".scenario-item");
  assert.equal(await page.locator(".scenario-item").count(), 1);
  await page.click(".scenario-item");
  await page.waitForSelector("[data-copy-scenario]");
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text) => {
          window.copiedScenario = text;
        },
      },
    });
  });
  await page.click("[data-copy-scenario]");
  assert.equal(
    await page.evaluate(() => window.copiedScenario),
    new URL("./", url).href + "#scenario/life-1",
  );
  await page.click('[data-decision="0"]');
  await page.click("[data-new-try]");
  assert.equal(await page.locator("[data-decision]:enabled").count(), 3);
  assert.equal((await state()).scenarios["life-1"], 3);
  await page.goto(url + "#practice");
  await page.selectOption("#practice-scope", "life");
  await page.click('[data-mode="scenarios"]');
  const visited = new Set();
  for (let i = 0; i < 6; i++) {
    const id = await page.getAttribute(
      "#round [data-scenario]",
      "data-scenario",
    );
    assert.ok(id.startsWith("life-"));
    visited.add(id);
    await page.click('[data-decision="0"]');
    await page.click("[data-advance]");
  }
  assert.equal(visited.size, 6);
  assert.match(await page.innerText("#round"), /6 of 6 on the first try/);
  await page.setViewportSize({ width: 320, height: 740 });
  let count = 0;
  for (const [id, q] of Object.entries(scenarios)) {
    if (
      process.env.SITE_URL &&
      ![
        "cells-3",
        "neural-6",
        "plants-4",
        "imaging-6",
        "microbes-4",
        "expression-2",
        "rhythms-2",
        "behavior-5",
        "inference-3",
        "phylogeny-4",
      ].includes(id)
    )
      continue;
    await page.goto(url + "#scenario/" + id);
    const host = page.locator('[data-scenario="' + id + '"]');
    await host.waitFor();
    assert.equal(await host.locator("h2").textContent(), q.prompt);
    const results = await host.evaluate(
      (el, options) => {
        const seen = [];
        for (const [text] of options) {
          const button = Array.from(el.querySelectorAll("button")).find(
            (b) => b.querySelector("b").textContent === text,
          );
          button.click();
          seen.push([
            el.querySelector("[role=status]").textContent,
            button.disabled,
            button.className,
          ]);
        }
        el.querySelector("summary").click();
        const data = el.querySelector(".case-data");
        return [
          seen,
          el.querySelectorAll(".choice-reasons h3").length,
          document.documentElement.scrollWidth - innerWidth,
          data ? data.scrollWidth - data.clientWidth : 0,
        ];
      },
      [...q.errors, q.correct],
    );
    const [seen, reasons, overflow, hidden] = results;
    for (const [i, [, why]] of [...q.errors, q.correct].entries()) {
      const right = i === 2;
      assert.deepEqual(
        seen[i],
        [
          (right ? "Correct. " : "Try again. ") + why,
          true,
          right ? "right" : "wrong",
        ],
        id,
      );
    }
    assert.equal(reasons, 3);
    assert.ok(overflow <= 1 && hidden <= 1, id + " needs horizontal scrolling");
    count++;
  }
  await page.goto(url + "#progress");
  await page.waitForSelector('.dash-review a[href="#scenarios"]');
  const saved = JSON.parse(await file("[data-export]"));
  assert.equal(saved.scenarios["imaging-6"], 2);
  assert.equal(saved.done.length, 0);
  assert.deepEqual(saved.attempts, {});
  const journal = await file("[data-journal]");
  assert.match(journal, /#scenario\/imaging-6.*revisit/);
  await set(previous);
  await page.setViewportSize({ width: 1280, height: 900 });
  console.log(
    "PASS scenario review, new attempts, filters and",
    count * 3,
    "feedback decisions at 320 px",
  );
}
