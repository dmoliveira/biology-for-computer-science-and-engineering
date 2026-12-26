import test from "node:test";
import assert from "node:assert/strict";
import { labs } from "../src/labs.js";
import { modules, fresh } from "../src/study.js";
import { guide, template, reviewDays } from "../src/resources.js";
test("A guide for each lab and community templates made of public course links", () => {
  assert.deepEqual(Object.keys(guide).sort(), Object.keys(labs).sort());
  for (const m of modules)
    for (const topic of ["q-a", "show-and-tell", "ideas"]) {
      const outline = template(topic, m);
      assert.ok(outline.includes("/" + m.id + ")"));
      assert.match(outline, /https:\/\/dmoliveira\.github\.io\//);
      assert.doesNotMatch(outline, /undefined|\?run=|localhost/);
    }
});
test("Review calendar groups future sessions and omits due checks", () => {
  const st = fresh(),
    now = Date.now();
  st.reviews = {
    "life-1": { due: now },
    "life-2": { due: now + 86400000 },
    "life-3": { due: now + 86400000 },
    "life-4": { due: now + 4 * 86400000 },
  };
  assert.deepEqual(
    reviewDays(st, now).map(([, n]) => n),
    [2, 1],
  );
});
