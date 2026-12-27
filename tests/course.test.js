import test from "node:test";
import { datasets } from "../scripts/datasets.js";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  modules,
  lessons,
  findLesson,
  choices,
  restore,
  fresh,
  schedule,
  resume,
  toggle,
} from "../src/study.js";
import { labs } from "../src/labs.js";
import { films } from "../src/films.js";
import {
  rotate,
  feedback,
  ratio,
  move,
  spikes,
  contacts,
  molecules,
  drift,
  sites,
  predict,
  cross,
} from "../src/models.js";
test("Complete course, unique IDs and all linked assets", () => {
  assert.equal(modules.length, 24);
  assert.equal(new Set([...lessons, ...modules].map((x) => x.id)).size, 168);
  for (const [i, m] of modules.entries()) {
    assert.equal(m.number, i + 1);
    assert(labs[m.lab] && m.project && m.brief);
    assert(existsSync("public/art/" + m.number + ".webp"));
    assert.equal(m.lessons.length, 6);
    for (const [j, l] of m.lessons.entries()) {
      assert.equal(l.id, m.id + "-" + (j + 1));
      assert.equal(new Set(choices(l)).size, 3);
      assert(choices(l).includes(l.answer));
      for (const field of [
        "title",
        "body",
        "example",
        "question",
        "answer",
        "exercise",
        "solution",
        "term",
        "definition",
        "heading",
        "detail",
        "bridge",
        "hint",
        "reason",
      ])
        assert(l[field]?.trim());
      assert(l.refs.length && l.task.prompt && l.task.explain);
      if ("value" in l.task) {
        assert(Number.isFinite(l.task.value) && l.task.unit);
      } else {
        assert(
          l.task.answer &&
            new Set([l.task.answer, ...l.task.distractors]).size === 3,
        );
      }
    }
  }
  for (const f of films) {
    assert(findLesson(f.lesson));
    for (const ext of [".mp4", ".mp3", ".jpg", ".vtt"])
      assert(existsSync("public/films/" + f.name + ext));
    const captions = readFileSync("public/films/" + f.name + ".vtt", "utf8");
    let last = 0;
    for (const [start, end, words] of f.cues) {
      assert(start >= last && start < end && end <= f.length);
      last = end;
      assert(captions.includes(words));
    }
  }
});
test("Backup and study schedule survive round trip, reject malformed imports", () => {
  const st = fresh(),
    id = lessons[0].id;
  st.saved = toggle(st.saved, id);
  st.notes[id] = "a < b";
  assert.equal(resume(st), id);
  st.done = [id];
  assert.equal(resume(st), lessons[1].id);
  let now = 0;
  for (const days of [1, 3, 7, 14, 30, 30]) {
    schedule(st, id, true, now);
    schedule(st, id, true, now + 1);
    now += days * 86400000;
    assert.equal(st.reviews[id].due, now);
  }
  schedule(st, id, false, now);
  assert.equal(st.reviews[id].stage, 0);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(st))), st);
  for (const bad of [
    { notes: { invalid: "note" } },
    { done: ["life"] },
    { reviews: { [id]: { due: "now" } } },
    { version: 9 },
    { saved: ["fake"] },
  ])
    assert.throws(() => restore({ ...st, ...bad }));
});
test("Scaling, Mendelian probability and diffusion invariants", () => {
  assert.equal(ratio(3), 2 * ratio(6));
  assert.equal(cross("Aa", "Aa").frequency, 0.25);
  assert.equal(cross("Aa", "aa").frequency, 0.5);
  let p = [
    [0, 0],
    [540, 250],
  ];
  for (let i = 0; i < 100; i++) {
    p = move(p, 60, () => i % 2);
    assert(p.every(([x, y]) => x >= 0 && x <= 540 && y >= 0 && y <= 250));
  }
  assert.equal(p.length, 2);
});
test("3D rotations preserve distances and contacts are symmetric", () => {
  for (const atom of molecules.flatMap((m) => m.points))
    assert(
      Math.abs(Math.hypot(...rotate(atom, 35, -17)) - Math.hypot(...atom)) <
        1e-10,
    );
  for (const cutoff of [0.9, 1.1, 1.5, 1.8]) {
    const map = contacts(cutoff);
    map.forEach((row, i) => row.forEach((v, j) => assert.equal(v, map[j][i])));
    assert(map.every((row, i) => !row[i]));
  }
  assert.equal(contacts(1.8).flat().filter(Boolean).length, 30);
});
test("Delay, leak, drift and held-out prediction", () => {
  assert.deepEqual(feedback(1, 1).slice(0, 7), [8, 0, -8, -8, 0, 8, 8]);
  assert.equal(spikes(0.1, 10).n, 0);
  assert.equal(spikes(2, 13).n, 11);
  assert.deepEqual(drift(40, 7, 1), drift(40, 7, 1));
  assert(drift(10, 5, 1.2).every((x) => x >= 0 && x <= 1));
  assert.equal(predict(3).baseline, 2);
  assert.equal(predict(3).error, 4.875);
  assert.deepEqual(
    readFileSync("public/counts.csv", "utf8")
      .trim()
      .split("\n")
      .slice(1)
      .map((row) => row.split(",").slice(1).map(Number)),
    sites,
  );
});
test("Every lab renders at both control extremes", () => {
  for (const [id, lab] of Object.entries(labs))
    for (const max of [true, false]) {
      const params = lab.fields.map(([, lo, hi]) =>
        Array.isArray(lo) ? (max ? lo.length - 1 : 0) : max ? hi : lo,
      );
      const [svg, summary] = lab.draw(params, { data: datasets[id] }, "step");
      assert(
        svg && summary && !/NaN|undefined|Infinity/.test(svg + summary),
        lab.title,
      );
    }
});

test("Each module has a stable project heading in the workbook", () => {
  const guide = readFileSync("docs/workbook.md", "utf8")
    .toLowerCase()
    .split("\n");
  for (const m of modules)
    assert(
      guide.includes(
        "## " +
          String(m.number).padStart(2, "0") +
          " " +
          m.project.toLowerCase(),
      ),
      m.project,
    );
});
