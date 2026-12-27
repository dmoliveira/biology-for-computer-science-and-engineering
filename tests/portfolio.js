import assert from "node:assert/strict";
import { AxeBuilder } from "@axe-core/playwright";
import { modules, key, restore } from "../src/study.js";
import { yearOf, reflections } from "../src/portfolio-data.js";
import { portfolioMarkdown } from "../src/workbook.js";

export async function checkPortfolio(page, url, file) {
  const size = page.viewportSize();
  const narrow = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "Portfolio overflows at 320px",
    );
  const contrast = async () => {
    if (process.env.SITE_URL) return;
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    assert.deepEqual(
      result.violations.map((v) => [v.id, ...v.nodes.map((n) => n.target)]),
      [],
    );
  };
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(url + "#projects");
  await page.click('.actions a[href="#portfolio"]');
  await page.waitForSelector("#year-1");
  assert.equal(
    await page.locator('.selection a[href="#portfolio/preview"]').count(),
    0,
  );
  for (const m of modules) {
    const y = yearOf(m);
    await page.selectOption("#year-" + y, m.id);
    const input = page.locator("#evidence-" + m.id);
    assert.ok(await input.isVisible());
    const section = input.locator("xpath=ancestor::section[1]");
    assert.equal(
      await section.locator(".reflection a").getAttribute("href"),
      "#lesson/" + reflections[m.id][0],
    );
    await narrow();
  }
  await page.selectOption("#year-1", "life");
  await page.fill("#evidence-life", "Hold back this earlier version");
  await page.selectOption("#year-1", "plants");
  await page.fill(
    "#evidence-plants",
    "Humidity changed the budget.\n</textarea><b>inert</b>",
  );
  await page.fill("#revision-plants", "Separate the two flows.");
  const trial = await page
    .locator("#trial-plants option")
    .nth(1)
    .getAttribute("value");
  assert.match(trial, /^#lab\/leaf\?run=/);
  await page.selectOption("#trial-plants", trial);
  await page.selectOption("#year-2", "neural");
  await page.fill("#revision-neural", "I would compare spike timing.");
  await page.selectOption("#year-3", "imaging");
  await page.fill("#evidence-imaging", "An edge moved by two pixels.");
  await page.selectOption("#year-4", "phylogeny");
  await page.fill("#evidence-phylogeny", "Two trees cost six changes each.");
  await page.fill("#comparison", "The same sensor can hide changes.");
  await page.reload();
  assert.equal(await page.inputValue("#trial-plants"), trial);
  assert.match(await page.inputValue("#evidence-plants"), /<b>inert/);
  assert.equal(await page.locator(".portfolio b").count(), 0);
  await narrow();
  await contrast();
  await page.click('.selection a[href="#portfolio/preview"]');
  await page.waitForSelector(".portfolio-paper");
  assert.equal(await page.locator(".portfolio-paper").count(), 5);
  assert.equal(await page.locator(".portfolio-paper b").count(), 0);
  assert.equal(
    await page.locator(".portfolio-paper .text-btn").getAttribute("href"),
    trial,
  );
  await page.click(".markdown-file summary");
  const expected = await page.inputValue(".markdown-file textarea");
  const before = restore(
    await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key),
  );
  assert.equal(expected, portfolioMarkdown(before.portfolio));
  assert.doesNotMatch(
    expected,
    /earlier version|My water budget|function stored|5 \/ 8 points/,
  );
  assert.match(expected, /Separate the two flows/);
  assert.match(expected, /Two trees cost six changes each/);
  await narrow();
  await contrast();
  await page.emulateMedia({ media: "print" });
  assert.equal(
    await page.locator(".portfolio-reading aside").isVisible(),
    false,
  );
  assert.equal(await page.locator(".markdown-file").isVisible(), false);
  assert.ok(await page.locator(".portfolio-paper").first().isVisible());
  await page.emulateMedia({ media: "screen" });
  // The download must contain the version that was actually reviewed.
  const tab = await page.context().newPage();
  try {
    await tab.goto(url + "#portfolio");
    await tab.fill("#comparison", "New, unreviewed revision");
    await page.waitForFunction(
      (k) =>
        JSON.parse(localStorage.getItem(k)).portfolio.reflection.includes(
          "unreviewed",
        ),
      key,
    );
    assert.equal(await file("[data-port-file]"), expected);
  } finally {
    await tab.close();
  }
  await page.click(".portfolio-reading .crumb");
  assert.match(await page.inputValue("#comparison"), /unreviewed/);
  await page.selectOption("#trial-plants", "");
  await page.selectOption("#year-2", "");
  await page.click('.selection a[href="#portfolio/preview"]');
  const current = await file("[data-port-file]");
  assert.doesNotMatch(current, /spike timing|#lab\/leaf/);
  assert.match(current, /unreviewed/);
  await page.goto(url + "#progress");
  const saved = restore(JSON.parse(await file("[data-export]")));
  assert.equal(saved.portfolio.choices[2], undefined);
  assert.match(saved.portfolio.entries.neural.revision, /spike timing/);
  assert.equal(saved.portfolio.entries.plants.trial, undefined);
  await page.setViewportSize(size);
  console.log(
    "PASS portfolio prompts, 4-year selection, private drafts, replays, print, snapshots and backup",
  );
}
