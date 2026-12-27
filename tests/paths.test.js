import { test } from "node:test";
import assert from "node:assert/strict";
import { cases } from "../src/cases.js";
import {
  terms,
  tracks,
  findModule,
  findLesson,
  labFor,
  restore,
  fresh,
} from "../src/study.js";
import { workshops } from "../src/workshop-data.js";
import { weeklyRows, pathSummary } from "../src/paths.js";
import { labs } from "../src/labs.js";
import { learningJournal } from "../src/workbook.js";
test("Weekly CSV has the lessons, labs, projects and code in the chosen order", () => {
  for (const [track, { order }] of Object.entries(tracks)) {
    const rows = weeklyRows(track);
    assert.equal(rows.length, 1 + order.length * 7);
    assert.ok(rows.every((r) => r.length === 10));
    for (const [i, m] of order.entries()) {
      const group = rows.slice(1 + i * 7, 8 + i * 7);
      assert.deepEqual(
        group.map((a) => a[4]),
        [...m.lessons.map((l) => l.title), m.project],
      );
      for (const record of group) {
        const w = Object.entries(workshops).find(([, w]) =>
          record[5].endsWith("#lesson/" + w.lesson),
        );
        if (w) {
          assert.equal(record[8], w[1].title);
          assert.ok(record[9].endsWith("#workshop/" + w[0]));
        } else assert.deepEqual(record.slice(8), ["", ""]);
      }
      const last = m.lessons.at(-1);
      assert.equal(group[5][6], labs[labFor(last)].title);
      assert.ok(group[5][7].endsWith("#lab/" + labFor(last) + "/" + last.id));
      assert.ok(group[6][7].endsWith("#code/" + m.id));
      assert.ok(group.every((r) => r[0] === m.title));
    }
    const st = { ...fresh(), track };
    const path = pathSummary(st);
    assert.equal(path.next.id, "life-1");
    assert.equal(path.total, order.length * 6);
    st.done = order.flatMap((m) => m.lessons.map((l) => l.id));
    assert.equal(pathSummary(st).next, undefined);
  }
});
test("Eight end-of-term cases connect the three term modules to a complete dataset and worked reasoning", async () => {
  assert.equal(cases.length, terms.length);
  const st = fresh();
  for (const [i, c] of cases.entries()) {
    assert.deepEqual(
      c.lessons.map((id) => findModule(findLesson(id).id)),
      terms[i],
    );
    assert.ok(labs[c.lab]);
    assert.equal(c.asks.length, 3);
    assert.ok(
      c.asks.every(([title, q, a]) => title && q.length > 30 && a.length > 90),
    );
    assert.ok(
      c.rows.length >= 3 &&
        c.rows.every((row) => row.length === c.columns.length),
    );
    st.investigations[i + 1] = { done: true, body: "My private analysis " + i };
  }
  assert.deepEqual(restore(st), st);
  assert.match(await learningJournal(st, []), /My private analysis 7/);
  assert.throws(() =>
    restore({ ...st, investigations: { 0: { body: "", done: true } } }),
  );
  assert.throws(() =>
    restore({ ...st, investigations: { 2: { body: "", done: 1 } } }),
  );
  assert.throws(() =>
    restore({
      ...st,
      investigations: { 5: { body: "x".repeat(8001), done: true } },
    }),
  );
});
