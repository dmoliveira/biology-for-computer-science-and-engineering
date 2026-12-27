import test from "node:test";
import assert from "node:assert/strict";
import {
  fresh,
  restore,
  modules,
  findLesson,
  findModule,
  projectLabs,
} from "../src/study.js";
import {
  portfolioYears,
  yearOf,
  reflections,
  selectedCount,
} from "../src/portfolio-data.js";
import { portfolioMarkdown, learningJournal } from "../src/workbook.js";
import { defaults, runLink } from "../src/trials.js";

test("Each year offers six projects, cross-module questions and only related lab settings", () => {
  assert.deepEqual(
    Object.keys(reflections).sort(),
    modules.map((m) => m.id).sort(),
  );
  for (const y of portfolioYears) {
    const group = modules.filter((m) => yearOf(m) === y);
    assert.equal(group.length, 6);
    for (const m of group) {
      const [id, prompt] = reflections[m.id];
      assert.ok(findLesson(id));
      assert.notEqual(findModule(id), m);
      assert.ok(prompt.includes("?"));
      for (const lab of projectLabs(m)) {
        const st = fresh();
        st.portfolio.choices[y] = m.id;
        st.portfolio.entries[m.id] = { trial: { lab, ...defaults(lab) } };
        const copy = restore(JSON.parse(JSON.stringify(st)));
        assert.deepEqual(copy, st);
        assert.ok(
          portfolioMarkdown(copy.portfolio).includes(
            runLink(lab, defaults(lab)),
          ),
        );
      }
    }
  }
});

test("An earlier evolution portfolio can still replay a cell lineage", () => {
  const st = fresh();
  st.portfolio.choices[2] = "evolution";
  st.portfolio.entries.evolution = {
    trial: { lab: "lineage", values: [4, 800], step: 0 },
  };
  assert.deepEqual(restore(st).portfolio, st.portfolio);
});

test("A portfolio excludes private work, unselected reflections and other lab trials", async () => {
  const st = fresh();
  st.notes["life-1"] = "Private lesson";
  st.programs.life = { source: "private code", passed: false };
  st.drafts.plants = "Private plant report";
  st.trials.leaf = [defaults("leaf")];
  st.portfolio.choices = { 1: "plants", 2: "motion", 3: "data" };
  st.portfolio.entries = {
    life: {
      evidence: "Set aside",
      trial: { lab: "scale", ...defaults("scale") },
    },
    plants: {
      evidence: "Wider pores\r\n![inert](somewhere)",
      revision: "Count leaves",
    },
    motion: { evidence: "Wing loading" },
    data: { trial: { lab: "prediction", ...defaults("prediction") } },
  };
  st.portfolio.reflection = "Earlier assumption";
  const p = restore(st).portfolio;
  const md = portfolioMarkdown(p);
  assert.equal(selectedCount(p), 3);
  assert.match(md, /    Wider pores\n    !\[inert\]/);
  assert.match(md, /Count leaves/);
  assert.match(md, /Wing loading/);
  assert.match(md, /Earlier assumption/);
  assert.match(md, /#lab\/prediction\?run=/);
  assert.doesNotMatch(
    md,
    /private|set aside|#project\/life|#lab\/(scale|leaf)/i,
  );
  delete p.choices[1];
  assert.doesNotMatch(portfolioMarkdown(p), /Wider pores|Count leaves/);
  const all = await learningJournal(st, []);
  for (const t of [
    "Set aside",
    "Private lesson",
    "Private plant report",
    "private code",
    "Earlier assumption",
    "Unselected draft",
  ])
    assert.ok(all.includes(t));
});

test("Portfolio backups reject unknown projects, mismatched years, unrelated or malformed replays and oversized notes", () => {
  const st = fresh();
  const patch = (changes) =>
    restore({ ...st, portfolio: { ...st.portfolio, ...changes } });
  for (const t of [
    { choices: { 1: "senses" } },
    { choices: { 4: "life" } },
    { choices: { 0: "ghost" } },
    { entries: { constructor: {} } },
    { entries: { plants: { trial: { lab: "scale", ...defaults("scale") } } } },
    { entries: { plants: { trial: { lab: "leaf", step: 0, values: [1] } } } },
    { entries: { plants: { revision: 42 } } },
    { reflection: "x".repeat(1501) },
  ])
    assert.throws(() => patch(t));
  const clean = patch({
    entries: {
      plants: {
        trial: { lab: "leaf", ...defaults("leaf"), url: "untrusted" },
        title: "untrusted",
      },
    },
  });
  assert.doesNotMatch(JSON.stringify(clean), /untrusted/);
});
