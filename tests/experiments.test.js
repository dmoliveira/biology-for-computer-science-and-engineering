import test from "node:test";
import { datasets } from "../scripts/datasets.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { modules, lessons, terms, labFor, lessonLab } from "../src/study.js";
import { labs } from "../src/labs.js";
import { decodeRun, defaults, replay } from "../src/trials.js";
import readings from "../src/readings.json" with { type: "json" };
import {
  divisions,
  lineage,
  leafExchange,
  lever,
  sampleStrip,
  diversity,
  wing,
  overlap,
  routes,
  euler,
  readSurvey,
  compareSurvey,
} from "../src/experiments.js";

const raw = readFileSync("public/data/penguins.csv", "utf8");
const survey = readSurvey(raw);
function near(x, y) {
  assert(Math.abs(x - y) < 1e-8, `${x} differs from ${y}`);
}

test("Every term has two main modules and an elective, every lesson has sources and usable practice", () => {
  assert.equal(terms.length, 8);
  for (const list of terms) {
    assert.equal(list.length, 3);
    assert.equal(list.filter((m) => m.elective).length, 1);
  }
  assert.equal(
    new Set(lessons.map((l) => l.term.toLowerCase())).size,
    lessons.length,
  );
  assert.equal(new Set(lessons.map((l) => l.task.prompt)).size, lessons.length);
  for (const l of lessons) {
    assert(labs[labFor(l)]);
    for (const k of l.refs) {
      const [title, url] = readings[k];
      assert(title.length > 6 && new URL(url).protocol === "https:", k);
    }
  }
  assert.equal(
    new Set(lessons.flatMap((l) => l.refs)).size,
    Object.keys(readings).length,
  );
  assert.equal(
    new Set(lessons.map((l) => labFor(l))).size,
    Object.keys(labs).length,
  );
  for (const m of modules) assert(m.lessons.some((l) => labFor(l) === m.lab));
});

test("Lesson investigations have distinct prompts, valid starting settings and reproducible results", () => {
  assert.equal(
    new Set(lessons.map((l) => l.investigation.question)).size,
    lessons.length,
  );
  for (const l of lessons) {
    const { question, answer, trial } = l.investigation;
    const id = labFor(l);
    const [path, params] = lessonLab(l).split("?");
    assert.equal(path, "lab/" + id + "/" + l.id);
    assert.ok(question.endsWith("?") && answer.length > 65, l.id);
    const decoded = decodeRun(id, params);
    assert.deepEqual(decoded, trial ?? null, l.id);
    const [graphic, summary, table] = replay(
      id,
      decoded || defaults(id),
      datasets[id],
    );
    assert.doesNotMatch(graphic + summary, /NaN|Infinity|undefined/, l.id);
    assert.ok(table.length >= 2 && summary.length > 0, l.id);
  }
});

test("Palmer survey is unchanged and rejects missing data as measurements", () => {
  assert.equal(
    createHash("sha256").update(raw).digest("hex"),
    "f204db2c753b0937caac3cb35258562c14f073e4bbc76be24b4c51ce22767a93",
  );
  assert.equal(survey.length, 344);
  const all = compareSurvey(survey, 2, 3);
  assert.equal(all.paired.length, 342);
  assert.equal(all.excluded, 2);
  near(all.correlation, 0.8712017673060112);
  const adelie = compareSurvey(survey, 2, 3, 1);
  assert.equal(adelie.paired.length, 151);
  near(adelie.correlation, 0.4682016942179393);
  assert.equal(compareSurvey(survey, 2, 3, 2, 1).selected, 0);
  assert.equal(compareSurvey(survey, 2, 3, 2, 1).correlation, null);
  for (let x = 0; x < 4; x++)
    for (let y = 0; y < 4; y++)
      for (let i = 0; i <= 3; i++)
        for (let j = 0; j <= 3; j++)
          for (let yr = 0; yr <= 3; yr++) {
            const q = compareSurvey(survey, x, y, i, j, yr);
            assert(q.correlation === null || Math.abs(q.correlation) <= 1);
            assert.equal(q.paired.length + q.excluded, q.selected);
          }
  assert.throws(() => readSurvey(raw.replace("39.1", "?")));
});

test("All 29 models expose matching table columns and valid output for every control", () => {
  assert.equal(Object.keys(labs).length, 29);
  for (const [id, lab] of Object.entries(labs)) {
    const defaults = lab.fields.map((f) => f[3] ?? 0);
    for (const [i, [, lo, hi]] of lab.fields.entries())
      for (const v of Array.isArray(lo) ? lo.map((_, k) => k) : [lo, hi]) {
        const [svg, summary, table] = lab.draw(defaults.with(i, v), {
          data: datasets[id],
        });
        assert(!/NaN|Infinity|undefined/.test(svg + summary), lab.title);
        assert(
          table.length > 0 &&
            table.every((row) => row.length === table[0].length),
          lab.title,
        );
      }
  }
  const a = {},
    b = { target: 100 };
  labs.diffusion.draw([20, 3], a, "step");
  const out = labs.diffusion.draw([20, 3], a, "step");
  assert.deepEqual(labs.diffusion.draw([20, 3], b), out);
  labs.diffusion.draw([20, 4], a);
  assert.equal(a.t, 0);
});
test("A pH step is multiplicative and equal water potentials balance at the membrane", () => {
  for (let a = 4; a <= 9; a++) {
    for (let b = 4; b <= 9; b++) {
      const [, , table] = labs.ph.draw([a, b]);
      near(table[2][3], 10 ** (a - b));
      near(table[2][2] / table[1][2], table[2][3]);
    }
  }
  for (let i = 0; i <= 12; i++) {
    for (let j = 0; j <= i; j++) {
      const [graphic, summary, rows] = labs.osmosis.draw([
        -j / 10,
        -i / 10,
        (i - j) / 10,
      ]);
      near(rows[1][3], rows[2][3]);
      assert.match(summary, /No net flow/);
      assert.doesNotMatch(graphic, /NaN|Infinity/);
    }
  }
  assert.match(labs.osmosis.draw([-0.2, -0.8, 0])[1], /Water enters/);
  assert.match(labs.osmosis.draw([-0.2, -0.8, 0.8])[1], /Water leaves/);
});

test("Geometry, sampling and physical balances agree with the workbook", () => {
  assert.deepEqual(leafExchange(50, 25, 100), {
    carbon: 6,
    water: 3.75,
    feasible: true,
  });
  assert(!leafExchange(100, 75, 50).feasible);
  const tree = lineage(divisions);
  assert.deepEqual(tree.active, ["E", "F", "G", "H", "I"]);
  assert.equal(
    tree.active.reduce((sum, id) => sum + tree.history.get(id).volume, 0),
    800,
  );
  assert.throws(() => lineage(["ABC", "ADE"]));
  assert.throws(() => lineage(["ABC", "BCF"]));
  for (const v of sampleStrip(4, 4, 0)) near(v, 100);
  for (const [i, v] of sampleStrip(4, 8, 0).entries()) near(v, i % 2 ? 0 : 100);
  for (const v of sampleStrip(4, 8, 90)) near(v, 50);
  near(lever(10, 30, 6, 30).force, 100);
  near(lever(10, 30, 6, 90).force, 50);
  near(routes(12, 3, 3, true).total, 2);
  near(routes(12, 3, 3, false).total, 8);
  assert(euler(2, 3).values[1] < 0);
  const error = (n) => Math.abs(euler(2, n).values.at(-1) - euler(2, n).exact);
  assert(error(32) < error(8));
});
test("Diversity, overlap, and segmentation boundary conventions", () => {
  near(diversity([8, 2, 0, 0]).score, 0.32);
  near(diversity([5, 5, 0, 0]).score, 0.5);
  near(diversity([0, 1, 4, 5]).score, 0.58);
  assert.equal(diversity([0, 0, 0, 0]).score, null);
  assert.equal(overlap(8, 12, 15, 9), 5);
  assert.equal(overlap(8, 12, 20, 9), 0);
  const ref = wing(170, 0);
  assert.equal(ref.area, 4.06);
  assert.equal(ref.precision, 1);
  assert.equal(ref.recall, 1);
  assert.equal(wing(0, 100).precision, null);
  for (const shade of [0, 25, 50, 75, 100]) {
    let previous = 0;
    for (let t = 0; t <= 255; t += 5) {
      const w = wing(t, shade);
      assert.equal(w.tp + w.fn, 406);
      assert(w.area >= previous);
      previous = w.area;
      assert.equal(w.pixels.filter((p) => p.chosen).length, w.tp + w.fp);
    }
  }
});
