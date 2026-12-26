import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  workshops,
  workshopIds,
  workshopFields,
  workshopPair,
  workshopLink,
  responseFields,
  studentBook,
  teachingBook,
} from "../src/workshop-data.js";
import { fresh, restore, labFor, findLesson } from "../src/study.js";
import { courseURL, workshopReport, learningJournal } from "../src/workbook.js";
import { readSurvey } from "../src/experiments.js";
import { decodeRun, replay } from "../src/trials.js";
import { labs } from "../src/labs.js";
import { searchCourse } from "../src/search.js";
const survey = readSurvey(readFileSync("public/data/penguins.csv", "utf8"));

test("Each lab has a searchable workshop, a relevant lesson and two distinct reproducible trials", () => {
  assert.deepEqual(new Set(workshopIds), new Set(Object.keys(labs)));
  assert.equal(searchCourse("", "Workshop").length, 20);
  for (const [id, w] of Object.entries(workshops)) {
    assert.equal(labFor(findLesson(w.lesson)), id);
    assert.equal(searchCourse(w.title, "Workshop")[0].url, "workshop/" + id);
    for (const field of [
      "question",
      "observe",
      "reason",
      "answer",
      "pitfall",
      "extend",
      "check",
    ])
      assert.ok(w[field]?.length > 25, id + " " + field);
    const pair = workshopPair(id);
    assert.equal(pair.length, 2);
    assert.notDeepEqual(pair[0], pair[1]);
    assert.ok(workshopFields(id).some(([, a, b]) => a !== b));
    const rendered = pair.map((t) => {
      const link = workshopLink(id, t);
      assert.ok(link.startsWith("#lab/" + id + "/workshop?run="));
      assert.deepEqual(decodeRun(id, link.split("?")[1]), t);
      const result = replay(id, t, survey);
      assert.deepEqual(result, replay(id, t, survey));
      assert.doesNotMatch(JSON.stringify(result), /NaN|undefined/);
      assert.ok(result[2].length > 1, id);
      return result;
    });
    if (id === "contacts") {
      // This investigation deliberately changes only the projection.
      assert.notEqual(rendered[0][0], rendered[1][0]);
      assert.deepEqual(rendered[0][2], rendered[1][2]);
      const matrix = rendered[0][2].slice(1).map((row) => row.slice(1));
      assert.equal(
        matrix.flat().reduce((a, b) => a + b, 0),
        12,
      );
      assert.equal(matrix[0][5], 1);
      continue;
    }
    assert.notDeepEqual(
      rendered[0][2],
      rendered[1][2],
      id + " should change the measurements",
    );
  }
});

test("Both published booklets point to the exact online workshop, its current trials and lesson", () => {
  for (const file of [studentBook, teachingBook]) {
    const pdf = readFileSync("public/" + file).toString("latin1");
    assert.equal(pdf.slice(0, 5), "%PDF-");
    assert.ok(pdf.length < 3_000_000);
    const links = new Set(
      [...pdf.matchAll(/\/URI \(([^)]+)\)/g)].map((m) => m[1]),
    );
    for (const id of workshopIds) {
      for (const target of [
        "#workshop/" + id,
        "#lesson/" + workshops[id].lesson,
        ...workshopPair(id).map((t) => workshopLink(id, t)),
      ])
        assert.ok(links.has(courseURL + target), file + " missing " + target);
    }
  }
});

test("Workshop records are optional for old backups and checked on import", () => {
  const st = fresh();
  delete st.workshops;
  assert.deepEqual(restore(st).workshops, {});
  for (const workshops of [
    null,
    [],
    false,
    { bad: { done: true } },
    { scale: {} },
    { scale: { done: 1 } },
    { scale: { done: false, trialB: [] } },
    JSON.parse('{"__proto__":{"done":true}}'),
  ]) {
    assert.throws(() => restore({ ...st, workshops }), /workshop/);
  }
  for (const field of responseFields) {
    const work = { scale: { done: false, [field]: "a".repeat(2400) } };
    assert.deepEqual(restore({ ...st, workshops: work }).workshops, work);
    work.scale[field] += "x";
    assert.throws(() => restore({ ...st, workshops: work }), /workshop/);
  }
});

test("A workshop report isolates one student's responses from the rest of the private journal", async () => {
  const st = fresh();
  st.notes["life-1"] = "Other lesson";
  st.workshops.scale = {
    done: true,
    prediction: "Prediction 1\r\n# Header",
    trialA: "trial one",
    trialB: "trial two",
    interpretation: "<b>interpretation</b>",
    extension: "more ideas",
  };
  st.workshops.leaf = { done: false, prediction: "Other workshop" };
  const saved = restore(JSON.parse(JSON.stringify(st)));
  assert.deepEqual(saved, st);
  const report = workshopReport("scale", saved);
  assert.doesNotMatch(report, /Other lesson|Other workshop/);
  assert.match(report, /\[x\]/);
  assert.match(report, /    Prediction 1\n    # Header/);
  for (const field of responseFields.slice(1))
    assert.ok(report.includes("    " + st.workshops.scale[field]));
  for (const t of workshopPair("scale"))
    assert.ok(report.includes(courseURL + workshopLink("scale", t)));
  const journal = await learningJournal(saved, []);
  assert.ok(
    journal.includes("Other lesson") &&
      journal.includes("Other workshop") &&
      journal.includes("trial two"),
  );
});
