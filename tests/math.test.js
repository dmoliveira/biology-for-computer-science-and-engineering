import test from "node:test";
import assert from "node:assert/strict";
import { mathFigure } from "../src/math-figures.js";
import {
  methods,
  methodIds,
  problemsPerMethod,
  methodTotal,
} from "../src/methods.js";
import { mathProblem } from "../src/math-problems.js";
import { mathStats, markMath, nextMath, readMath } from "../src/math-state.js";
import {
  fresh,
  restore,
  lessons,
  numericAnswer,
  matches,
} from "../src/study.js";
import { labs } from "../src/labs.js";
import { searchCourse } from "../src/search.js";

test("Every numerical lesson has a hint, worked example and link to the right skill", () => {
  const routes = searchCourse("", "Method").map((e) => e.url);
  assert.equal(routes.length, methodIds.length);
  for (const l of lessons) {
    const t = l.task;
    if (!t.unit) continue;
    assert.ok(t.start?.length >= 40, l.id);
    assert.ok(Object.hasOwn(methods, t.method), l.id);
    assert.ok(routes.includes("math/" + t.method));
  }
  for (const id of methodIds) {
    const m = methods[id];
    assert.ok(
      m.example.length > 70 && m.explain.length > 120 && m.trap.length > 45,
      id,
    );
    assert.ok(Object.hasOwn(labs, m.lab), id);
    assert.ok(lessons.some((l) => l.task.method === id));
    const figure = mathFigure(id);
    assert.ok(figure.startsWith("<svg") && figure.endsWith("</svg>"));
    assert.doesNotMatch(figure, /undefined|NaN|Infinity|@\{/);
  }
});

test("All 144 numbered problems remain stable across revisits and have checkable answers", () => {
  // Columns repeat the three contexts in each group with fresh inputs.
  const expected = {
    scale: [1.2, 0.5, 8, 1.875, 3, 27, 2.7, 9, 64, 3.675, 20, 125],
    rates: [16, 2, 240, 24, 3, 360, 32, 4, 480, 40, 5, 600],
    percent: [20, 8, 40, 25, 10, 50, 30, 12, 60, 35, 14, 70],
    balance: [36, -8, 1, 33, -5, 4, 30, -2, 7, 27, 1, 10],
    products: [1.2, 80, 8, 1.8, 120, 12, 2.4, 160, 16, 3, 200, 20],
    powers: [4, 32, 3, 8, 16, 4, 16, 8, 5, 32, 4, 6],
    counting: [14, 6, 9, 19, 8, 12, 24, 10, 15, 29, 12, 18],
    sets: [16, 0.2, 12, 15, 0.3, 11, 14, 0.4, 10, 13, 0.5, 9],
    steps: [8, -1, 18, 12, -1.5, 27, 16, -2, 36, 20, -2.5, 45],
    averages: [4, 6, 3.5, 5, 6.5, 4.5, 6, 7, 5.5, 7, 7.5, 6.5],
    chance: [64, 15, 36, 36, 30, 64, 16, 45, 84, 4, 60, 96],
    errors: [-1, 1.5, 2, 0, 2, 3, 1, 2.5, 4, 2, 3, 5],
  };
  const seen = new Set();
  for (const id of methodIds) {
    for (let i = 0; i < problemsPerMethod; i++) {
      const p = mathProblem(id, i);
      assert.deepEqual(p, mathProblem(id, i));
      assert.equal(p.value, expected[id][i], id + " " + (i + 1));
      assert.ok(
        p.unit &&
          p.prompt.length > 50 &&
          p.lead.length > 20 &&
          p.steps.includes(String(p.value)),
        id,
      );
      assert.ok(matches(numericAnswer(String(p.value)), p.value));
      assert.doesNotMatch(p.prompt + p.steps, /NaN|undefined|@\{|Infinity/);
      assert.ok(!seen.has(p.prompt));
      seen.add(p.prompt);
    }
  }
  assert.equal(seen.size, 144);
  for (const args of [
    ["rates", -1],
    ["steps", 12],
    ["scale", 3.14],
    ["constructor", 0],
    ["__proto__", 0],
  ])
    assert.equal(mathProblem(...args), undefined);
});

test("A revealed solution stays in the retry pool and solved problems are counted once", () => {
  const st = fresh();
  assert.equal(nextMath(st, "steps"), 0);
  assert.equal(markMath(st, "steps", 0, false), 1);
  assert.equal(nextMath(st, "steps", 0), 1);
  assert.equal(markMath(st, "steps", 0, true), 2);
  assert.equal(markMath(st, "steps", 0, true), 2);
  assert.equal(markMath(st, "steps", 1, true), 3);
  assert.equal(markMath(st, "steps", 1, false), 3);
  assert.deepEqual(mathStats(st, "steps"), {
    total: 12,
    solved: 2,
    first: 1,
    revisit: 0,
  });
  markMath(st, "errors", 0, false);
  assert.equal(mathStats(st).revisit, 1);
  const copy = restore(JSON.parse(JSON.stringify(st)));
  assert.deepEqual(copy, st);
  for (const id of methodIds)
    for (let i = 0; i < problemsPerMethod; i++) markMath(copy, id, i, true);
  assert.equal(mathStats(st).solved, 2);
  assert.equal(mathStats(copy).solved, methodTotal);
  assert.equal(mathStats(copy).first, methodTotal - 2);
  assert.equal(nextMath(copy, "errors"), -1);
  for (const math of [
    { other: [] },
    { steps: Array(12).fill(-1) },
    { rates: Array(12).fill(4) },
    { rates: [] },
    null,
    [],
    JSON.parse('{"__proto__":[]}'),
  ])
    assert.throws(() => readMath(math));
  assert.throws(() => restore({ ...copy, math: { errors: [3] } }));
});
