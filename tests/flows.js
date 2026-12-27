import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { key, findLesson, choices, tracks } from "../src/study.js";
import { films } from "../src/films.js";
import plates from "../src/plates.json" with { type: "json" };

export async function checkNavigation(page, url) {
  const go = async (path, selector) => {
    await page.goto(url + "#" + path);
    await page.waitForSelector(selector);
  };
  const state = () =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key);
  async function rows(selector) {
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      page.click(selector),
    ]);
    return readFileSync(await file.path(), "utf8")
      .trim()
      .split("\r\n");
  }
  await go("plan", "[data-path]");
  await page.click("[data-path=computing]");
  assert.equal((await state()).track, "computing");
  const count = tracks.computing.order.length;
  assert.equal(await page.locator(".path-order a").count(), count);
  assert.equal((await rows("[data-weeks]")).length, 1 + count * 7);
  await page.reload();
  await page.waitForSelector("[data-path=computing][aria-pressed=true]");
  await page.click('a[href="#case/4"]');
  await page.fill("#case-notes", "Private observation <b>on colonies</b>");
  const data = await rows("[data-observations]");
  assert.equal(data.length, 5);
  await page.click("[data-case]");
  assert.equal((await state()).investigations["4"].done, true);
  await go("saved", "#cases");
  await page.click('a[href="#case/4"]');
  assert.match(await page.inputValue("#case-notes"), /Private observation/);
  assert.equal(await page.locator("#response b").count(), 0);
  await go("case/7", "#case-notes");
  assert.equal((await rows("[data-observations]")).length, 12);
  await page.click('a[href="#lab/messages/case-7"]');
  await page.waitForSelector("#model-summary");
  await page.click(".crumb");
  await page.waitForSelector("#case-notes");
  await go("case/8", "#case-notes");
  assert.equal((await rows("[data-observations]")).length, 5);
  await page.locator(".case-ask summary").nth(1).click();
  assert.match(
    await page.innerText(".case-ask:nth-of-type(2) details"),
    /6, 6 and 8/,
  );
  await go("community/plants", "#topic-module");
  assert.equal(await page.inputValue("#topic-module"), "plants");
  assert.equal(await page.inputValue("#topic"), "show-and-tell");
  const outline = await page.inputValue("#outline");
  assert.match(outline, /#project\/plants/);
  assert.doesNotMatch(outline, /Private observation|water budget|\?run=/);
  await page.selectOption("#topic", "ideas");
  assert.match(
    await page.getAttribute("#topic-link", "href"),
    /categories\/ideas$/,
  );
  await go("labs/3d", ".lab-grid");
  assert.equal(await page.locator(".labcard").count(), 3);
  await page.click('a[href="#labs/films"]');
  await page.waitForSelector(".film");
  assert.equal(await page.locator(".film").count(), films.length);
  await go("glossary", "#glossary-input");
  await page.selectOption("#glossary-scope", "imaging");
  assert.equal(await page.locator(".term-card").count(), 6);
  await page.fill("#glossary-input", "calibration");
  assert.equal(await page.locator(".term-card").count(), 1);
  await page.click(".term-card h2 a");
  await page.waitForSelector(".definition-page");
  await page.press("body", "Control+k");
  await page.selectOption("#search-type", "Exercise");
  await page.fill("#query", "reachability");
  await page.press("#query", "ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForSelector("#source");
  assert.equal(new URL(page.url()).hash, "#code/ecology");
  console.log(
    "PASS plans, case data, notes, community privacy, filters and keyboard search",
  );

  await go("lesson/cells-2", "#activity");
  const question = await page.innerText("#activity p");
  await page.click("#activity");
  await page.waitForSelector("#model-summary");
  assert.equal(await page.innerText(".intro p"), question);
  assert.match(await page.innerText("#model-summary"), /Water enters/);
  await page.locator(".controls input").last().press("End");
  assert.match(await page.innerText("#model-summary"), /Water leaves/);
  await page.click('button[type="reset"]');
  assert.match(await page.innerText("#model-summary"), /Water enters/);
  await page.click(".lab-solution summary");
  assert.match(await page.innerText(".lab-solution p"), /0.6 MPa/);
  await page.click(".crumb");
  await page.waitForSelector("#activity");
  await go("lab/osmosis/cells-2", "#model-summary");
  assert.match(await page.innerText("#model-summary"), /Water enters/);
  await go("lesson/plants-4", "#notes");
  await page.click('[data-setting="large"]');
  await page.click('[data-setting="focus"]');
  await page.selectOption("#rate", "1.25");
  await page.reload();
  await page.waitForSelector(".lesson-page.focus-mode.large-type");
  assert.equal(await page.inputValue("#rate"), "1.25");
  await page.click('[data-setting="focus"]');
  const y = await page.locator("#activity").evaluate((el) => {
    el.scrollIntoView({ block: "center" });
    return scrollY;
  });
  assert(y > 80);
  await page.click("#activity");
  await page.waitForSelector(".experiment");
  await page.click(".crumb");
  await page.waitForSelector("#activity");
  await page.waitForFunction((y) => Math.abs(scrollY - y) < 5, y);
  await page.click("#activity");
  await page.waitForSelector(".experiment");
  await page.goBack();
  await page.waitForSelector("#activity");
  await page.waitForFunction((y) => Math.abs(scrollY - y) < 5, y);
  await page.click("[data-solution]");
  assert.equal((await state()).attempts["plants-4"].retry, true);
  await go("practice", "[data-mode]");
  await page.click('a[href="#practice/apply/retry"]');
  await page.waitForSelector('[data-apply="plants-4"]');
  async function answer() {
    const kind = await page
      .locator("[data-apply],[data-quiz]")
      .first()
      .evaluate((el) => ({ ...el.dataset }));
    const l = findLesson(kind.apply || kind.quiz);
    if (kind.quiz)
      await page.click('[data-answer="' + choices(l).indexOf(l.answer) + '"]');
    else if (l.task.unit) {
      await page.fill("[name=number]", String(l.task.value).replace(".", ","));
      await page.click(".calculation button");
    } else
      await page.click(
        '[data-option="' + choices(l, true).indexOf(l.task.answer) + '"]',
      );
    await page.click("[data-advance]");
  }
  await answer();
  assert.equal((await state()).attempts["plants-4"].retry, false);
  await go("practice/mixed/plants", "#round [data-quiz]");
  for (let i = 0; i < 6; ++i) await answer();
  assert.match(await page.innerText("#round"), /6 of 6/);
  await go("practice/cards/cells", "[data-flip]");
  for (let i = 0; i < 6; ++i) {
    await page.click("[data-flip]");
    await page.click('[data-grade="' + (i === 0 ? 0 : 1) + '"]');
  }
  assert.match(await page.innerText("#round"), /5 of 6/);
  await page.click("[data-again]");
  await page.click("[data-flip]");
  await page.click('[data-grade="1"]');
  assert.match(await page.innerText("#round"), /1 of 1/);
  console.log(
    "PASS reader settings, return position, application retries, mixed practice and flashcards",
  );

  for (const p of plates) {
    await go("atlas/" + p.id, ".atlas-drawing");
    await page.waitForFunction(
      (title) =>
        document.querySelector(".atlas-top")?.textContent.includes(title),
      p.title,
    );
    await page.click('.pin-map [data-pin="1"]');
    assert.equal(new URL(page.url()).hash, "#atlas/" + p.id + "/2");
    assert.equal(await page.innerText(".atlas-reader h2"), p.parts[1][0]);
    await page.click("[data-atlas-mode]");
    for (let i = 0; i < p.parts.length; i++) {
      const clue = await page.innerText(".atlas-reader p");
      const n = p.parts.findIndex((part) => part[1] === clue);
      assert.notEqual(n, -1, p.id + " " + clue);
      if (!i)
        await page.click('[data-guess="' + ((n + 1) % p.parts.length) + '"]');
      await page.click('[data-guess="' + n + '"]');
      await page.click("[data-more]");
    }
    assert.match(
      await page.innerText(".atlas-reader h2"),
      new RegExp(p.parts.length - 1 + " of " + p.parts.length),
    );
  }
  console.log(
    "PASS every plate and structure, missed labels, deep links and score",
  );
}
