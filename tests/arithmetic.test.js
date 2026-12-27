import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { modules, matches, numericAnswer } from "../src/study.js";

// Recompute from the stated quantities, independently of the answer key.
// A null entry is an interpretation question rather than a calculation.
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const mean = (xs) => sum(xs) / xs.length;
const rows = readFileSync(
  new URL("../public/data/penguins.csv", import.meta.url),
  "utf8",
)
  .trim()
  .split(/\r?\n/)
  .map((row) => row.split(","));
const fields = rows.shift();
const present = (x) => x !== "" && x !== "NA";
const paired = rows.filter((row) =>
  ["flipper_length_mm", "body_mass_g"].every((k) =>
    present(row[fields.indexOf(k)]),
  ),
);
const complete = rows.filter((row) => row.every(present));
const solutions = {
  life: [
    null,
    40 * 3 + 60,
    (50 * 2) / 20,
    900 / 30,
    mean([9 - 7, 11 - 9, 13 - 11]),
    (12 / 60) * 45,
  ],
  chemistry: [
    12 - 10,
    null,
    null,
    10 ** -4 / 10 ** -7,
    new Set(["BAAAA", "ABAAA", "AABAA", "AAABA", "AAAAB"]).size,
    (10 + 3 * 2) / (1 + 3),
  ],
  cells: [null, null, 2 * (15 / 5) ** 2, null, null, (12 + 6) / (4 + 2 + 3)],
  heredity: [
    Math.ceil(Math.log2(5)),
    30 + 8 - 12,
    4 * 2,
    100 * (1 / 4) ** 2,
    null,
    100 * 0.5 * 0.5,
  ],
  energy: [
    450 - 90 - 40,
    Math.floor(17 / 6) + 1,
    null,
    (100 * (90 - 18)) / 90,
    62 - 21 - 14,
    (100 * 60) / 240,
  ],
  neural: [
    null,
    -+62,
    1000 / 5,
    4 - 3 + 5,
    8 / (40 / 1000),
    (1.2 / 40) * 1000 + 6,
  ],
  physiology: [
    70 - 95,
    3 * (18 / 6),
    (12 * 3) / 2,
    20 / Math.log2(64 / 4),
    8 * (1 - 1.5) ** 3,
    9 - 4,
  ],
  evolution: [
    (100 * (2 * 12 + 6)) / (2 * (12 + 6 + 2)),
    (100 * 60) / 80,
    100 / 20,
    0.75 * 20 + 0.25 * 60,
    ["A", "B", "C"].length,
    null,
  ],
  ecology: [
    84 / 3.5,
    0.4 * 250 * (1 - 250 / 1000),
    ["grass-rabbit-fox", "grass-mouse-fox"].length,
    (100 * 180) / 1200,
    90 + (7 - 5) * 3,
    Math.max(0, Math.min(27, 18) - Math.max(12, 9)),
  ],
  structure: [
    31 - 1,
    2 * 3,
    Math.hypot(5 - 1, 2 - 2, 6 - 3),
    28 / 2,
    7.2 - 0.4,
    Math.sqrt(mean([0, 0, 0, 6 ** 2])),
  ],
  systems: [
    new Set(["B", "C", "D"]).size,
    1 + 2,
    5 / (1 - 0.75),
    -2 - 0.5 * 6,
    20 / 8,
    50 + 0.2 * (-3 * 50),
  ],
  data: [
    mean([4, 10]),
    mean([6, 10]),
    (8 * 2 + 2 * 5) / 10,
    mean([2, 5, 8, 12].map((n) => Math.abs(5 - n))),
    null,
    paired.length - complete.length,
  ],
  plants: [
    24 / 3,
    50 + 80 * 0.25,
    Math.abs(-0.3 - -1.2),
    18 / 6,
    65 - 21 - 8,
    200 * 0.6 * 0.75,
  ],
  development: [
    960 / 2 ** 4,
    3 + 13,
    null,
    null,
    (100 * 6) / 24,
    17 + 8 - (10 + 20),
  ],
  senses: [18 / 0.3, null, null, 1000 / 2, 48 / 4, 0.2 * 30],
  motion: [9 - 12, (80 * 5) / 100, (12 * 25) / 5, 36 / 1.5, 4 / 0.08, 1.5 ** 2],
  conservation: [
    [6, 0, 12, 1, 0, 7].filter((n) => n > 0).length,
    1 - sum([0.5, 0.25, 0.25].map((p) => p ** 2)),
    5 / (8 + 7 - 5),
    8 / (0.2 + 0.2),
    [["A", "B"], ["D"]].length,
    100 * (1 - 0.8) ** 2,
  ],
  imaging: [
    (3 / 150) * 80,
    (100 * (80 - 20)) / (100 - 20),
    5 * 0.04,
    mean([6, 15, 9]),
    300 * 0.1 ** 2,
    (100 * 200) / 250,
  ],
  microbes: [
    (5 / 25) * 60,
    (100 * 15) / 20,
    96 / 2 ** 3,
    1.5 - 2,
    32 - 20 - 5,
    5 * 2 - 1 * 4,
  ],
  expression: [
    13 + 8 - 6,
    (100 * 27) / 45,
    36 / 3 - 1,
    14 / 2 + 3,
    null,
    120 / 4,
  ],
  rhythms: [
    (77 - 5) / 3,
    (16 - 4) / 2,
    6 * (23.5 - 24),
    4 * (45 - 30),
    4 * 5,
    mean([8, 8, 2, 2]),
  ],
  behavior: [
    24 / 6,
    null,
    70 - 45,
    (100 * (18 - 6)) / 30,
    48 / 6,
    100 * (1 - 0.5 ** 2),
  ],
  inference: [
    6,
    Math.sqrt(9),
    (44 / 50) * 100,
    10 / Math.sqrt(25),
    (100 * 7) / 70,
    8 - 2.5,
  ],
  phylogeny: [null, 4 + 1, 10 - 3 - 2, 3 + 2 * 4, 10 - 7, (100 * 180) / 240],
};
test("Independent calculations reproduce all 125 numerical answer keys", () => {
  assert.equal(paired.length, 342);
  assert.equal(complete.length, 333);
  let checked = 0;
  for (const m of modules) {
    assert.equal(solutions[m.id]?.length, m.lessons.length, m.id);
    m.lessons.forEach((l, i) => {
      const result = solutions[m.id][i],
        task = l.task;
      if (result === null) {
        assert.ok(task.answer && !task.unit, l.id);
        return;
      }
      assert.ok(task.unit, l.id);
      assert.ok(
        matches(numericAnswer(String(result)), task.value),
        l.id + " expected " + result,
      );
      assert.ok(
        matches(numericAnswer(String(task.value).replace(".", ",")), result),
        l.id,
      );
      assert.ok(!matches(result + 0.01, task.value), l.id);
      checked++;
    });
  }
  assert.equal(checked, 125);
});
