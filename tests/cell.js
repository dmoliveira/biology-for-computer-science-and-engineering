import assert from "node:assert/strict";
import { parts, routeSteps, cargoPin } from "../src/cell-syllabus.js";
export async function checkCell(page, url) {
  // Address changes do not depend on a WebGL frame. Watch the browser URL
  // directly, including on systems where software rendering can delay a frame.
  const hash = (target) =>
    page.waitForURL((u) => u.hash === target, {
      timeout: 2500,
      waitUntil: "commit",
    });
  const pick = (id) => page.locator('[data-piece="' + id + '"]');
  const view = (id) => page.locator('[data-view="' + id + '"]');
  const permitted = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (gl) gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  });
  // A direct illustrated link should work without any 3D module or context.
  const base = await page.evaluate(() => performance.now());
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(url + "#cell?view=2d");
  await page.waitForSelector(".anatomy.flat .cell-spot");
  assert.equal(await page.locator(".cell-spot").count(), 6);
  assert.ok(await page.locator(".anatomy canvas").isHidden());
  for (const [id, p] of Object.entries(parts)) {
    const spot = page.locator('[data-plate-part="' + id + '"]');
    await spot.press("Enter");
    await hash("#cell/" + id + "?view=2d");
    assert.equal(await page.innerText("#explanation h2"), p.title);
    assert.equal(await spot.getAttribute("aria-pressed"), "true");
    assert.equal(await pick(id).getAttribute("aria-pressed"), "true");
  }
  await page.click("[data-tour]");
  for (const [i, [id, title]] of routeSteps.entries()) {
    await hash("#cell/route?view=2d");
    const point = await page
      .locator(".cargo-pin")
      .evaluate((el) => [
        parseFloat(el.style.left),
        parseFloat(el.style.top),
        Number(el.textContent),
      ]);
    assert.deepEqual(point, [...cargoPin(i), i + 1]);
    assert.match(
      await page.innerText(".scene-tip"),
      new RegExp(parts[id].title),
    );
    assert.equal(await page.innerText("#explanation h2"), title);
    await page.click('[data-tour-step="1"]');
  }
  await hash("#cell?view=2d");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  );
  assert.deepEqual(
    await page.evaluate(
      (since) =>
        performance
          .getEntriesByType("resource")
          .filter(
            (e) =>
              e.startTime >= since &&
              /three-(renderer|core)|cell-scene-/.test(e.name),
          )
          .map((e) => e.name),
      base,
    ),
    [],
  );
  console.log(
    "PASS illustrated deep link, six keyboard targets and five stops without loading Three.js",
  );
  await page.setViewportSize({ width: 1040, height: 900 });
  await page.click("[data-display]");
  await hash("#cell");
  await page.waitForSelector(
    permitted ? ".anatomy.interactive" : ".anatomy.flat",
  );
  const canvas = page.locator(".anatomy canvas");
  if (permitted) {
    await page.waitForFunction(
      () => document.querySelector(".anatomy canvas").width !== 300,
    );
    const box = await canvas.boundingBox();
    // On the front-facing cutaway, this point is on the exposed nucleus.
    await canvas.click({
      position: { x: box.width * 0.4, y: box.height * 0.427 },
    });
    await page.waitForSelector('[data-piece="nucleus"][aria-pressed="true"]');
    await page.waitForSelector(".part-marker");
    const x = () => page.locator(".part-marker").evaluate((e) => e.style.left);
    const before = await x();
    await canvas.press("ArrowRight");
    await page.waitForFunction(
      (before) => document.querySelector(".part-marker").style.left !== before,
      before,
    );
    await canvas.press("=");
    await page.waitForFunction(
      () => document.querySelector("#magnification").textContent === "125%",
    );
    await canvas.press("Home");
    await page.waitForFunction(
      () => document.querySelector("#magnification").textContent === "100%",
    );
    const { x: bx, y: by, width: w, height: h } = await canvas.boundingBox();
    await page.mouse.move(bx + w * 0.45, by + h * 0.5);
    await page.mouse.down();
    await page.mouse.move(bx + w * 0.8, by + h * 0.6, { steps: 4 });
    await page.mouse.up();
    await page.waitForFunction(
      (before) => document.querySelector(".part-marker").style.left !== before,
      before,
    );
    await view("spin").click();
    await page.waitForSelector('[data-view="spin"][aria-pressed="true"]');
    await view("reset").press("Enter");
    await page.waitForSelector('[data-view="spin"][aria-pressed="false"]');
    await pick("nucleus").click();
  }
  console.log("PASS navigation controls", permitted ? "3D" : "2D");
  for (const [id, p] of Object.entries(parts)) {
    await pick(id).click();
    assert.equal(await page.innerText("#explanation h2"), p.title);
    assert.equal(
      await page.getAttribute("#explanation a", "href"),
      "#lesson/" + p.lesson,
    );
    await hash("#cell/" + id);
    if (permitted) {
      await page.waitForSelector(".part-marker");
      await page.click("[data-isolate]");
      await page.waitForSelector(".part-marker", { state: "hidden" });
      assert.equal(await page.textContent("[data-isolate]"), "Whole cell");
      await page.click("[data-isolate]");
      await page.waitForSelector(".part-marker");
    }
  }
  console.log("PASS structure selection and lesson targets");
  await page.setViewportSize({ width: 390, height: 840 });
  await page.click("[data-tour]");
  const forward = page.locator('[data-tour-step="1"]'),
    back = page.locator('[data-tour-step="-1"]');
  assert.ok(await back.isDisabled());
  assert.ok(await page.locator(".part-list").isHidden());
  await forward.click();
  if (permitted) {
    await page.click("[data-display]");
    await hash("#cell/route?view=2d");
    await page.waitForSelector(".anatomy.flat .cargo-pin");
    assert.equal(await page.innerText(".cargo-pin"), "2");
    await page.click("[data-display]");
    await hash("#cell/route");
    await page.waitForSelector(".anatomy.interactive .part-marker");
    assert.equal(await page.innerText("#explanation h2"), routeSteps[1][1]);
  }
  await back.click();
  for (const [id, title] of routeSteps) {
    assert.equal(await page.innerText("#explanation h2"), title);
    assert.equal(await pick(id).getAttribute("aria-pressed"), "true");
    await hash("#cell/route");
    await forward.click();
  }
  await hash("#cell");
  assert.equal(await page.innerText("#explanation h2"), "Look inside");
  await page.goto(url + "#atlas/cell");
  await page.waitForSelector(".pin-map");
  assert.equal(await canvas.count(), 0);
  await page.setViewportSize({ width: 1280, height: 900 });
  // No WebGL on this fresh document. The same content and tour must work,
  // without fetching the renderer. Also covers the pre-render onboarding view.
  const flat = await page.context().browser().newPage();
  try {
    await flat.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
        return kind === "webgl2" ? null : original.call(this, kind, ...args);
      };
    });
    await flat.goto(url + "#cell/golgi");
    await flat.waitForSelector(".anatomy.flat");
    assert.ok(await flat.locator(".scene-controls").isHidden());
    assert.equal(await flat.locator(".cell-spot").count(), 6);
    assert.equal(
      await flat.getAttribute("[data-plate-part=golgi]", "aria-pressed"),
      "true",
    );
    await flat.waitForFunction(
      () => document.querySelector(".cell-poster img").naturalWidth > 0,
    );
    assert.equal(await flat.innerText("#explanation h2"), parts.golgi.title);
    await flat.click("[data-piece=er]");
    assert.equal(await flat.innerText("#explanation h2"), parts.er.title);
    await flat.click("[data-tour]");
    await flat.click('[data-tour-step="1"]');
    assert.equal(await flat.innerText("#explanation h2"), routeSteps[1][1]);
    assert.equal(
      await flat.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .some((e) => /three-(renderer|core)|cell-scene-/.test(e.name)),
      ),
      false,
    );
  } finally {
    await flat.close();
  }
  console.log(
    "PASS cell cutaway",
    permitted ? "WebGL2," : "no WebGL2 on host,",
    "lesson links, tour and illustrated fallback",
  );
}
