import { trialRecords } from "./trials.js";
import m1 from "./course/life.json" with { type: "json" };
import m2 from "./course/chemistry.json" with { type: "json" };
import m3 from "./course/cells.json" with { type: "json" };
import m4 from "./course/heredity.json" with { type: "json" };
import m5 from "./course/energy.json" with { type: "json" };
import m6 from "./course/neural.json" with { type: "json" };
import m7 from "./course/physiology.json" with { type: "json" };
import m8 from "./course/evolution.json" with { type: "json" };
import m9 from "./course/ecology.json" with { type: "json" };
import m10 from "./course/structure.json" with { type: "json" };
import m11 from "./course/systems.json" with { type: "json" };
import m12 from "./course/data.json" with { type: "json" };
import m13 from "./course/plants.json" with { type: "json" };
import m14 from "./course/development.json" with { type: "json" };
import m15 from "./course/senses.json" with { type: "json" };
import m16 from "./course/motion.json" with { type: "json" };
import m17 from "./course/conservation.json" with { type: "json" };
import m18 from "./course/imaging.json" with { type: "json" };
export const modules = [
  m1,
  m2,
  m3,
  m4,
  m5,
  m6,
  m7,
  m8,
  m9,
  m10,
  m11,
  m12,
  m13,
  m14,
  m15,
  m16,
  m17,
  m18,
];

for (const m of modules) {
  m.elective = m.number > 12;
  m.level ??=
    m.number <= 3 ? "Foundations" : m.number <= 9 ? "Core" : "Advanced";
  m.term ??= Math.ceil(m.number / 2);
}
export const lessons = modules.flatMap((m) => m.lessons);
const specialized = {
  "physiology-2": "circulation",
  "ecology-6": "seasons",
  "systems-6": "euler",
  "data-6": "penguins",
  "data-3": "penguins",
  "energy-5": "leaf",
  "energy-6": "lever",
  "evolution-5": "lineage",
  "life-6": "pixels",
  "plants-6": "seasons",
  "conservation-4": "feedback",
  "conservation-6": "penguins",
  "motion-6": "scale",
  "senses-1": "signal",
  "senses-2": "sampling",
  "senses-5": "sampling",
};
export const labFor = (l) => specialized[l.id] ?? findModule(l.id).lab;
export const terms = Array.from({ length: 6 }, (_, i) =>
  modules.filter((m) => m.term === i + 1),
);

export const findLesson = (id) => lessons.find((l) => l.id === id);
export const findModule = (id) =>
  modules.find((m) => m.id === id || m.lessons.some((l) => l.id === id));
export const key = "lifestack.study.v1";
export function fresh() {
  return {
    version: 1,
    saved: [],
    done: [],
    projects: [],
    trials: {},
    notes: {},
    reviews: {},
    last: null,
    list: false,
  };
}
export function restore(value) {
  if (!value || value.version !== 1)
    throw Error("Use a LifeStack version 1 backup.");
  const result = fresh();
  for (const k of ["saved", "done", "projects"]) {
    if (
      !Array.isArray(value[k]) ||
      !value[k].every(
        (id) =>
          typeof id === "string" &&
          (k === "projects"
            ? modules.some((m) => m.id === id)
            : k === "done"
              ? findLesson(id)
              : findModule(id)),
      )
    )
      throw Error("Unrecognized item in " + k);
    result[k] = [...new Set(value[k])];
  }
  for (const [id, note] of Object.entries(value.notes)) {
    if (!findLesson(id) || typeof note !== "string" || note.length > 5000)
      throw Error("Invalid note");
    result.notes[id] = note;
  }
  for (const [id, r] of Object.entries(value.reviews)) {
    if (
      !findLesson(id) ||
      !Number.isInteger(r.stage) ||
      r.stage < 0 ||
      r.stage > 5 ||
      !Number.isSafeInteger(r.due) ||
      r.due < 0 ||
      r.due > 8640000000000000
    )
      throw Error("Invalid review");
    result.reviews[id] = { stage: r.stage, due: r.due };
  }
  if ("trials" in value) result.trials = trialRecords(value.trials);
  if (findLesson(value.last)) result.last = value.last;
  result.list = value.list === true;
  return result;
}
export function schedule(st, id, right, now = Date.now()) {
  const old = st.reviews[id];
  if (right && old && now < old.due) return;
  const stage = right ? Math.min(5, (old?.stage ?? 0) + 1) : 0;
  st.reviews[id] = { stage, due: now + [0, 1, 3, 7, 14, 30][stage] * 86400000 };
}
export const due = (st) =>
  lessons.filter((l) => st.reviews[l.id]?.due <= Date.now());
export const toggle = (items, id) =>
  items.includes(id) ? items.filter((k) => k !== id) : [...items, id];
export const resume = (st) =>
  findLesson(st.last) && !st.done.includes(st.last)
    ? st.last
    : lessons.find((l) => !st.done.includes(l.id))?.id;
export function choices(l) {
  const a = [...l.distractors];
  a.splice(
    (lessons.indexOf(l) * 7 + Math.floor(lessons.indexOf(l) / 4) + 1) % 3,
    0,
    l.answer,
  );
  return a;
}
