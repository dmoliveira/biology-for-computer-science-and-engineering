import { test } from "node:test";
import assert from "node:assert/strict";
import {
  lessons,
  fresh,
  restore,
  schedule,
  due,
  recordAnswer,
  totals,
} from "../src/study.js";
import {
  scenarioStats,
  scenarioChoices,
  scenarios,
  recordScenario,
} from "../src/scenario-data.js";
import { searchCourse } from "../src/search.js";
import { learningJournal } from "../src/workbook.js";

test("Every lesson has one searchable scenario and three distinct explanations", () => {
  assert.equal(lessons.length, 144);
  assert.deepEqual(
    Object.keys(scenarios),
    lessons.map((l) => l.id),
  );
  assert.equal(new Set(Object.values(scenarios).map((q) => q.title)).size, 144);
  const index = searchCourse("", "Scenario");
  assert.equal(index.length, 144);
  for (const l of lessons) {
    const q = scenarios[l.id],
      options = [q.correct, ...q.errors];
    assert.equal(
      index.find((row) => row.url === "scenario/" + l.id).title,
      q.title,
    );
    assert.ok(q.prompt.length > 48 && q.prompt.endsWith("?"), l.id);
    assert.notEqual(q.prompt, l.task.prompt);
    assert.notEqual(q.prompt, l.question);
    assert.equal(options.length, 3);
    assert.equal(new Set(options.map((o) => o[0])).size, 3);
    assert.equal(new Set(options.map((o) => o[1])).size, 3);
    for (const [choice, reason] of options) {
      assert.equal(choice.trim(), choice);
      assert.ok(choice && reason.length > 30, l.id);
      assert.equal(reason.trim(), reason);
    }
    if (q.table) {
      assert.ok(q.table.length >= 3 && q.table[0].length <= 4);
      for (const row of q.table) {
        assert.equal(row.length, q.table[0].length);
        for (const cell of row) assert.ok(String(cell).length > 0);
      }
    }
    const permutations = new Set();
    for (const a of [0, 0.4, 0.8])
      for (const b of [0, 0.6]) {
        const random = [a, b];
        const order = scenarioChoices(l.id, () => random.shift());
        assert.deepEqual(new Set(order), new Set(options));
        permutations.add(order.map((x) => options.indexOf(x)).join(""));
      }
    assert.equal(permutations.size, 6);
  }
});
test("Recalculate the 37 illustrated data questions from the rows shown to learners", () => {
  const number = (v) => +String(v).replace("−", "-");
  const checked = [];
  const rows = (id, answer) => {
    checked.push(id);
    const q = scenarios[id];
    assert.match(q.correct[0], answer, id);
    return q.table.slice(1);
  };
  const check = (id, answer, f, want) =>
    assert.deepEqual(rows(id, answer).map(f), want, id);
  const difference = ([, a, b]) => Math.abs(a - b);
  check("life-5", /12/, difference, [0, 1, 7]);
  check("chemistry-1", /Particle C/, ([, p, e]) => p - e, [1, 0, -1]);
  check("chemistry-6", /1\.5/, ([, v, m]) => m / v, [3, 4.5]);
  check("cells-3", /zero net/, (r) => r[1], [43, 43]);
  check("cells-6", /6 µm.*3 s/, ([t, x]) => x - 2 * t, [2, 2, 2, 2]);
  check("heredity-5", /environment/, ([, a, b]) => b - a, [2, 10]);
  check("heredity-6", /Linkage/, (r) => r[1] > 250, [true, true, false, false]);
  check("energy-2", /favorable/, (r) => number(r[1]), [12, -17]);
  check("energy-6", /B.*twice/, ([, w, t]) => w / t, [12, 24]);
  check("neural-2", /−65/, (r) => number(r[1]) + 10, [-50, 15]);
  check(
    "neural-4",
    /Only window 2/,
    ([, a, b, c]) => a + b + number(c),
    [4, 6],
  );
  check(
    "neural-5",
    /burst/,
    (r) => {
      const t = r[1].split(", ").map(Number);
      return [t.length, t[1] - t[0]];
    },
    [
      [4, 2],
      [4, 25],
    ],
  );
  check(
    "neural-6",
    /B, by 1/,
    ([, travel, n, wait]) => travel + n * wait,
    [10, 9],
  );
  check("physiology-3", /^B$/, difference, [20, 0, 10]);
  check("physiology-5", /decreasing/, (r) => r[1] - 10, [-8, 4, -2, 1]);
  check("evolution-2", /Type B/, ([, n, offspring]) => offspring / n, [1.5, 3]);
  check("ecology-1", /second morning/, (r) => r[2] / r[1], [6, 9]);
  check("ecology-2", /equal/, ([, n, k]) => (n * (k - n)) / k, [16, 16]);
  check("ecology-5", /gain of 2/, (r) => r[1], [20, 18, 6]);
  check(
    "structure-5",
    /Pair Q/,
    ([, d, e]) => Math.abs(d - 5) < Number(e.slice(1)),
    [false, true, false],
  );
  check("systems-4", /^−3$/, (r) => number(r[1]) * -0.5, [-5, -3, 1]);
  check("plants-4", /Half open/, ([, c, w]) => c >= 5 && w <= 3, [
    false,
    true,
    false,
  ]);
  check(
    "plants-5",
    /sink to a net source/,
    ([, incoming, out]) => out - incoming,
    [-6, 7],
  );
  assert.deepEqual(
    rows("development-2", /D and E/).find((row) => row.includes("D")),
    ["B", "D", "E"],
  );
  check("development-6", /same time/, (r) => r.slice(1), [
    [48, 4],
    [36, 12],
  ]);
  check("motion-2", /Pull B/, ([, f, d]) => (f * d) / 100, [0.6, 0.8]);
  check("microbes-3", /Profile B/, ([, surface, local]) => local / surface, [
    0.25,
    1 / 3,
  ]);
  check("microbes-4", /4 m/, ([, gain, loss]) => gain - loss, [2, 0, -1]);
  check("microbes-6", /A by 6/, ([, light, dark]) => 2 * light - dark, [5, -1]);
  check("expression-1", /Cell B/, ([, lost, final]) => final + lost, [20, 25]);
  check("expression-2", /Sample A/, ([, n, withB]) => withB / n, [0.8, 0.6]);
  check(
    "expression-6",
    /Cell B/,
    ([, n, rate]) => (n * parseInt(rate, 10)) / 100,
    [30, 40],
  );
  check(
    "rhythms-2",
    /Only the phase/,
    ([, min, max, peak]) => [(max - min) / 2, parseInt(peak, 10)],
    [
      [4, 7],
      [4, 13],
    ],
  );
  check(
    "behavior-1",
    /Window B/,
    ([, count, minutes]) => count / minutes,
    [3, 5],
  );
  check(
    "inference-3",
    /22 errors/,
    ([species, n, hits]) => (species === "Virginica" ? n - hits : hits),
    [0, 22],
  );
  const [a, b, c, d] = rows("phylogeny-3", /Stripe/);
  assert.deepEqual(
    a
      .slice(1)
      .map(
        (state, i) =>
          state === c[i + 1] && b[i + 1] === d[i + 1] && state !== b[i + 1],
      ),
    [false, true, false],
  );
  const splits = rows("phylogeny-4", /AC \| BD/);
  const columns = splits.reduce((n, row) => n + row[1], 0);
  assert.deepEqual(
    splits.map(([, matching]) => matching + 2 * (columns - matching)),
    [11, 9, 10],
  );
  assert.equal(checked.length, 37);
  assert.deepEqual(
    new Set(checked),
    new Set(Object.keys(scenarios).filter((k) => scenarios[k].table)),
  );
});

test("Regular review alternates formats and preserves a missed scenario until it is resolved", () => {
  const st = fresh(),
    id = "cells-3",
    day = 86400000;
  recordAnswer(st, id, true, false, 0);
  assert.equal(st.reviews[id].scenario, true);
  assert.equal(due(st, day)[0].id, id);
  recordScenario(st, id, false, true, true, day);
  assert.equal(st.reviews[id].scenario, true);
  assert.equal(st.reviews[id].stage, 0);
  assert.equal(due(st, day)[0].id, id);
  recordScenario(st, id, true, false, true, day);
  assert.ok(!st.reviews[id].scenario);
  assert.equal(st.reviews[id].due, day * 2);
  assert.equal(st.scenarios[id], 2);
  assert.equal(st.attempts[id].checks, 1);
  schedule(st, id, true, day * 2);
  assert.equal(st.reviews[id].scenario, true);
  recordScenario(st, id, true, true, true, day * 5);
  assert.ok(!st.reviews[id].scenario);
  assert.equal(st.reviews[id].due, day * 12);
  assert.equal(st.scenarios[id], 3);
});
test("Scenario outcomes survive backups and are independent of standalone concept scores", async () => {
  const old = fresh(),
    id = "senses-3";
  delete old.scenarios;
  assert.deepEqual(restore(old).scenarios, {});
  const st = restore(old);
  recordScenario(st, id, false, true);
  assert.equal(scenarioStats(st).revisit, 1);
  assert.equal(scenarioStats(st).solved, 0);
  recordScenario(st, id, true, false);
  assert.deepEqual(scenarioStats(st), {
    total: 144,
    solved: 1,
    independent: 0,
    revisit: 1,
    unseen: 143,
  });
  recordScenario(st, id, true, true);
  assert.equal(scenarioStats(st).independent, 1);
  assert.equal(totals(st).checks, 0);
  assert.deepEqual(st.done, []);
  assert.deepEqual(st.reviews, {});
  assert.deepEqual(restore(JSON.parse(JSON.stringify(st))), st);
  assert.match(
    await learningJournal(st, []),
    /#scenario\/senses-3.*independently/,
  );
  recordScenario(st, id, false, true);
  assert.equal(scenarioStats(st).solved, 1);
  assert.equal(scenarioStats(st).revisit, 1);
  for (const scenarios of [
    null,
    1,
    [],
    { [id]: true },
    { [id]: "1" },
    { [id]: 4 },
    { bad: 2 },
  ])
    assert.throws(() => restore({ ...old, scenarios }));
  assert.throws(() =>
    restore({
      ...old,
      reviews: { [id]: { stage: 2, due: 100, scenario: "yes" } },
    }),
  );
});
