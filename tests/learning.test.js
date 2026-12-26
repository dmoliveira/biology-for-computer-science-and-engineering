import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  restore,
  recordAnswer,
  resume,
  tracks,
  orderedLessons,
  lessons,
  choices,
  totals,
  matches,
  numericAnswer,
  due,
} from "../src/study.js";
test("Original v1 JSON opens with new features empty, and learner notes stay intact", () => {
  const legacy = {
    version: 1,
    list: true,
    last: "neural-3",
    done: ["neural-3"],
    saved: ["life", "systems-2"],
    reviews: { "neural-3": { stage: 2, due: 150 } },
    notes: { "data-1": "<test>&" },
    projects: ["structure"],
  };
  const st = restore(legacy);
  assert.deepEqual(st, { ...fresh(), ...legacy });
  assert.equal(resume(st), "neural-4");
  st.track = "field";
  assert.equal(resume(st), "life-1");
  st.trials.leaf = [{ values: [50, 25, 100], step: 0 }];
  st.scores.life = [0, 1, 2, null];
  st.drafts.life = "Budget in grams";
  st.programs.life = { source: "function stored(){return 3}", passed: false };
  st.rate = 1.25;
  st.focus = true;
  recordAnswer(st, "data-2", false, true);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(st))), st);
  for (const patch of [
    { scores: { life: [2, 2, 2, 3] } },
    { drafts: { life: "x".repeat(10001) } },
    { programs: { life: { source: "x".repeat(8001), passed: false } } },
    { programs: { life: { source: "test", passed: 1 } } },
    { trials: { leaf: [{ values: [100], step: 0 }] } },
    { attempts: { "data-2": { checks: 1 } } },
    { notes: null },
    { reviews: { "data-2": null } },
  ]) {
    assert.throws(() => restore({ ...st, ...patch }));
  }
});
test("Every study path can reach completion with stable lesson identifiers", () => {
  for (const track of Object.keys(tracks)) {
    const st = { ...fresh(), track };
    const list = orderedLessons(st);
    for (const lesson of list) {
      st.last = resume(st);
      assert.equal(st.last, lesson.id);
      st.done.push(st.last);
    }
    assert.equal(resume(st), undefined);
    assert.equal(new Set(list).size, list.length);
  }
});
test("Application checks, retries and spaced practice have independent counts", () => {
  const st = fresh(),
    id = "life-1";
  recordAnswer(st, id, false, false, 20);
  assert.equal(due(st, 20).length, 1);
  recordAnswer(st, id, true, false, 20);
  assert.equal(due(st, 20).length, 0);
  const date = st.reviews[id].due;
  recordAnswer(st, id, false, true, 21);
  assert.equal(totals(st).retry, 1);
  recordAnswer(st, id, true, true, 22);
  assert.equal(totals(st).applied, 1);
  assert.equal(totals(st).retry, 0);
  assert.equal(st.reviews[id].due, date);
  for (const l of lessons) {
    if ("value" in l.task)
      assert(matches(numericAnswer(l.task.value), l.task.value));
    else assert(choices(l, true).includes(l.task.answer));
  }
  assert(matches(numericAnswer("−2,5"), -2.5));
  assert(matches(numericAnswer("6.25e-1"), 0.625));
  for (const empty of ["", " ", "1/2", "4 mm", "0x10", "NaN", "Infinity", null])
    assert.equal(numericAnswer(empty), null);
});
