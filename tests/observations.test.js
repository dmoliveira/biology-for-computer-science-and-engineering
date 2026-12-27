import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { datasets } from "../scripts/datasets.js";
import {
  pondProfile,
  messageHistory,
  clockPeaks,
  foragingRates,
  randomization,
  scoreSplits,
  readIris,
  irisThreshold,
} from "../src/observations.js";
import { fieldLabs } from "../src/field-labs.js";

test("Carbon gain follows the fraction of light and balances losses at the predicted depth", () => {
  for (let half = 1; half <= 4; half++)
    for (let surface = 2; surface <= 12; surface++)
      for (let loss = 1; loss <= 6; loss++) {
        const { balance, rows } = pondProfile(half, surface, loss, 4);
        for (const r of rows) {
          assert.equal(r.net, r.gross - r.loss);
          if (r.depth >= half)
            assert.ok(
              Math.abs(r.gross * 2 - rows[r.depth - half].gross) < 1e-10,
            );
        }
        if (surface < loss) assert.equal(balance, null);
        else
          assert.ok(
            Math.abs(pondProfile(half, surface, loss, balance).selected.net) <
              1e-10,
          );
      }
  assert.equal(pondProfile(2, 8, 2, 4).selected.net, 0);
  assert.equal(pondProfile(1, 8, 2, 4).selected.net, -1.5);
});

test("A message contributes to the next reading, and the clock keeps elapsed time across midnight", () => {
  assert.deepEqual(
    messageHistory(0, 50)
      .slice(0, 6)
      .map((r) => r.protein),
    [0, 4, 6, 3, 1.5, 0.75],
  );
  assert.deepEqual(
    messageHistory(0, 0)
      .slice(0, 6)
      .map((r) => r.protein),
    [0, 4, 4, 0, 0, 0],
  );
  assert.deepEqual(
    messageHistory(2, 75)
      .slice(0, 6)
      .map((r) => r.message),
    [4, 4, 0, 0, 4, 4],
  );
  for (let p = 22; p <= 26; p += 0.5)
    for (let start = 0; start < 24; start++) {
      for (const r of clockPeaks(p, start, 12)) {
        assert.equal((r.day - 1) * 24 + r.local, r.elapsed + start);
        assert.equal(r.shift, r.elapsed - 24 * r.cycle);
      }
    }
  assert.deepEqual(clockPeaks(23, 6, 7).at(-1), {
    cycle: 7,
    elapsed: 161,
    day: 7,
    local: 23,
    shift: -7,
  });
});

test("Foraging models include travel and preserve both maximizing times when tied", () => {
  for (let travel = 1; travel <= 12; travel++) {
    const { rows, departures } = foragingRates(travel);
    let gain = 0;
    rows.forEach((row, i) => {
      gain += 24 - 2 * i;
      assert.equal(row.gain, gain);
      assert.equal(row.rate, gain / (travel + i + 1));
      assert.equal(
        departures.includes(i + 1),
        rows.every((other) => row.rate >= other.rate),
      );
    });
  }
  assert.deepEqual(foragingRates(3).departures, [6]);
  assert.deepEqual(foragingRates(9).departures, [8, 9]);
});

test("Count all equal-sized assignments and include ties at the observed difference", () => {
  const independent = [];
  for (let mask = 0; mask < 256; mask++) {
    const a = [2, 3, 4, 5, 6, 7, 8, 9].filter((_, i) => mask & (1 << i));
    if (a.length === 4) independent.push((a.reduce((x, y) => x + y) - 22) / 2);
  }
  const seen = new Set();
  for (let i = 1; i <= 70; i++) {
    const { groupA, difference, bins, count, total } = randomization(i, 0);
    seen.add(groupA.join(","));
    assert.equal(total, 70);
    assert.equal(
      count,
      independent.filter((x) => Math.abs(x) >= Math.abs(difference)).length,
    );
    assert.equal(
      randomization(i, 1).count,
      independent.filter((x) => x >= difference).length,
    );
    assert.equal(
      randomization(i, 2).count,
      independent.filter((x) => x <= difference).length,
    );
    assert.equal(difference + randomization(71 - i, 0).difference, 0);
    for (const b of bins)
      assert.equal(
        b.count,
        independent.filter((x) => x === b.difference).length,
      );
  }
  assert.equal(seen.size, 70);
  assert.equal(randomization(70, 0).count, 2);
  assert.equal(randomization(15, 0).count, 70);
  assert.equal(randomization(35, 0).count, 24);
});

test("The four-tip scores match an independent enumeration of all internal states", () => {
  const patterns = [
    [0, 0, 1, 1],
    [0, 1, 0, 1],
    [0, 1, 1, 0],
  ];
  const pairs = [
    [0, 1, 2, 3],
    [0, 2, 1, 3],
    [0, 3, 1, 2],
  ];
  function cost(trait, order) {
    const [a, b, c, d] = order.map((i) => trait[i]);
    return Math.min(
      ...[0, 1].flatMap((x) =>
        [0, 1].map(
          (y) =>
            Math.abs(a - x) +
            Math.abs(b - x) +
            Math.abs(x - y) +
            Math.abs(c - y) +
            Math.abs(d - y),
        ),
      ),
    );
  }
  for (let a = 0; a <= 8; a++)
    for (let b = 0; b <= 8; b++)
      for (let c = 0; c <= 8; c++) {
        const counts = [a, b, c],
          result = scoreSplits(counts);
        const scores = pairs.map((p) =>
          patterns.reduce((s, t, i) => s + cost(t, p) * counts[i], 0),
        );
        assert.deepEqual(
          result.rows.map((row) => row.cost),
          scores,
        );
        assert.equal(result.minimum, Math.min(...scores));
        assert.equal(
          result.winners.length,
          scores.filter((v) => v === result.minimum).length,
        );
      }
  assert.deepEqual(scoreSplits([2, 2, 0]).winners, ["AB | CD", "AC | BD"]);
});

test("The iris snapshot preserves all 150 observations and counts equality at the cutoff", () => {
  const source = readFileSync("public/data/iris.csv", "utf8");
  assert.equal(
    createHash("sha256").update(source).digest("hex"),
    "b9c2c79bfac42185ece47e3c0ac4b646594eccc0cf279546dd336b626ec9e70c",
  );
  const rows = datasets.iris;
  assert.equal(rows.length, 150);
  assert.deepEqual(rows[34].values, [4.9, 3.1, 1.5, 0.1]);
  assert.deepEqual(rows[37].values, [4.9, 3.1, 1.5, 0.1]);
  assert.throws(() => readIris(source.replace("Iris-setosa", "Unknown")));
  assert.throws(() => readIris(source.replace("5.1", "")));
  assert.throws(() => readIris(source.replace("5.1", "NaN")));
  const counts = (c) => irisThreshold(rows, 2, c, 2);
  for (const [cut, expected] of [
    [5, [44, 6, 2, 98]],
    [5.5, [28, 22, 0, 100]],
  ]) {
    const r = counts(cut);
    assert.deepEqual(
      [r.hits, r.misses, r.falseAlarms, r.correctRejections],
      expected,
    );
  }
  assert.equal(
    rows.filter((r) => r.species === 2 && r.values[2] > 5.5).length,
    25,
  );
  assert.equal(counts(8).precision, null);
  assert.equal(counts(0).recall, 1);
  for (let measure = 0; measure < 4; measure++)
    for (let target = 0; target < 3; target++) {
      let previous = 151;
      for (let i = 0; i <= 80; i++) {
        const { hits, falseAlarms, misses, correctRejections, groups } =
          irisThreshold(rows, measure, i / 10, target);
        assert.equal(hits + misses, 50);
        assert.equal(falseAlarms + correctRejections, 100);
        assert.ok(hits + falseAlarms <= previous);
        assert.equal(groups[target].flagged, hits);
        previous = hits + falseAlarms;
      }
    }
});

test("Each new lab explains its result, has a table and renders valid graphics at default settings", () => {
  for (const [id, lab] of Object.entries(fieldLabs)) {
    const [figure, result, rows, explanation] = lab.draw(
      lab.fields.map((f) => f[3]),
      { data: datasets[id] },
    );
    assert.ok(
      figure.includes("<text") && rows.length > 1 && result.length > 8,
      id,
    );
    assert.doesNotMatch(
      figure + result + explanation,
      /undefined|NaN|Infinity/,
    );
    assert.ok(
      rows.every((r) => r.length === rows[0].length),
      id,
    );
  }
});
