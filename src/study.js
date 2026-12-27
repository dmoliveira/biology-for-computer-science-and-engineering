import { blankPortfolio, readPortfolio } from "./portfolio-data.js";
import { restoreWorkshops } from "./workshop-data.js";
import { readMath } from "./math-state.js";
import { cases } from "./cases.js";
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
import m19 from "./course/microbes.json" with { type: "json" };
import m20 from "./course/expression.json" with { type: "json" };
import m21 from "./course/rhythms.json" with { type: "json" };
import m22 from "./course/behavior.json" with { type: "json" };
import m23 from "./course/inference.json" with { type: "json" };
import m24 from "./course/phylogeny.json" with { type: "json" };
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
  m19,
  m20,
  m21,
  m22,
  m23,
  m24,
];

for (const m of modules) {
  m.elective ??= m.number > 12;
  m.level ??=
    m.number <= 3 ? "Foundations" : m.number <= 9 ? "Core" : "Advanced";
  m.term ??= Math.ceil(m.number / 2);
}
export const lessons = modules.flatMap((m) => m.lessons);
const specialized = {
  "chemistry-4": "ph",
  "cells-4": "osmosis",
  "plants-3": "osmosis",
  "physiology-2": "circulation",
  "ecology-6": "seasons",
  "systems-6": "euler",
  "data-6": "penguins",
  "data-3": "penguins",
  "energy-5": "leaf",
  "energy-6": "lever",
  "evolution-5": "trees",
  "heredity-2": "messages",
  "inference-3": "iris",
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
export const projectLabs = (m) => [
  ...new Set([m.lab, ...m.lessons.map(labFor), ...(m.relatedLabs ?? [])]),
];
export const terms = Array.from(
  { length: Math.max(...modules.map((m) => m.term)) },
  (_, i) => modules.filter((m) => m.term === i + 1),
);

export const findLesson = (id) => lessons.find((l) => l.id === id);
export const findModule = (id) =>
  modules.find((m) => m.id === id || m.lessons.some((l) => l.id === id));
export const tracks = {
  course: {
    title: "Whole course",
    summary:
      "Start with the first 18 modules. The optional fourth year connects pond ecology, gene activity, clocks, behavior, statistics and evolutionary trees.",
    order: modules,
  },
  computing: {
    title: "Computer science",
    summary:
      "Trace a signal from a gene to a protein, analyze a field dataset and write a program to compare three evolutionary trees.",
    order: [m1, m2, m3, m4, m6, m8, m10, m11, m12, m18, m20, m23, m24],
  },
  engineering: {
    title: "Engineering",
    summary:
      "Study material balances, forces and feedback. Model a pond’s light gradient, a delayed protein signal and the drift of a biological clock.",
    order: [m1, m2, m3, m5, m13, m6, m7, m15, m16, m11, m19, m20, m21],
  },
  field: {
    title: "Ecology & data",
    summary:
      "Compare species, survey sites and feeding decisions. Test a hypothesis with a randomized comparison and examine competing histories.",
    order: [m1, m3, m4, m5, m13, m8, m9, m12, m17, m18, m19, m22, m23, m24],
  },
};
export const key = "lifestack.study.v1";
export const rates = [0.75, 1, 1.25, 1.5];
export function fresh() {
  return {
    version: 1,
    saved: [],
    done: [],
    projects: [],
    notes: {},
    reviews: {},
    last: null,
    list: false,
    trials: {},
    drafts: {},
    programs: {},
    investigations: {},
    scores: {},
    attempts: {},
    math: {},
    workshops: {},
    scenarios: {},
    portfolio: blankPortfolio(),
    track: "course",
    rate: 1,
    large: false,
    focus: false,
  };
}
const record = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
function entries(value) {
  if (!record(value)) throw Error("Invalid study data");
  return Object.entries(value);
}
const hasModule = (id) => modules.some((m) => m.id === id);
const validCount = (n) => Number.isSafeInteger(n) && n >= 0 && n <= 1e9;
export function restore(value) {
  if (!record(value) || value.version !== 1)
    throw Error("Use a LifeStack version 1 backup.");
  const out = fresh();
  for (const k of ["saved", "done", "projects"]) {
    const valid =
      k === "saved" ? findModule : k === "done" ? findLesson : hasModule;
    if (
      !Array.isArray(value[k]) ||
      !value[k].every((id) => typeof id === "string" && valid(id))
    )
      throw Error("Unrecognized item in " + k);
    out[k] = [...new Set(value[k])];
  }
  for (const [id, note] of entries(value.notes)) {
    if (!findLesson(id) || typeof note !== "string" || note.length > 5000)
      throw Error("Invalid note");
    out.notes[id] = note;
  }
  for (const [id, r] of entries(value.reviews)) {
    if (
      !findLesson(id) ||
      !record(r) ||
      !Number.isInteger(r.stage) ||
      r.stage < 0 ||
      r.stage > 5 ||
      !Number.isSafeInteger(r.due) ||
      r.due < 0 ||
      r.due > 8640000000000000
    )
      throw Error("Invalid review");
    if (r.scenario !== undefined && typeof r.scenario !== "boolean")
      throw Error("Invalid review format");
    out.reviews[id] = { stage: r.stage, due: r.due };
    if (r.scenario) out.reviews[id].scenario = true;
  }
  // These fields arrived after the original 60-lesson release. Older backups omit them.
  if ("portfolio" in value)
    out.portfolio = readPortfolio(value.portfolio, modules, projectLabs);
  if ("scenarios" in value)
    for (const [id, mark] of entries(value.scenarios)) {
      if (!findLesson(id) || ![1, 2, 3].includes(mark))
        throw Error("Invalid scenario record");
      out.scenarios[id] = mark;
    }
  if ("workshops" in value) out.workshops = restoreWorkshops(value.workshops);
  if ("math" in value) out.math = readMath(value.math);
  if ("trials" in value) out.trials = trialRecords(value.trials);
  if ("investigations" in value)
    for (const [id, entry] of entries(value.investigations)) {
      if (
        !cases.some((_, i) => String(i + 1) === id) ||
        !record(entry) ||
        typeof entry.body !== "string" ||
        entry.body.length > 8000 ||
        typeof entry.done !== "boolean"
      )
        throw Error("Invalid case study");
      out.investigations[id] = { body: entry.body, done: entry.done };
    }
  if ("programs" in value)
    for (const [id, item] of entries(value.programs)) {
      if (
        !hasModule(id) ||
        !record(item) ||
        typeof item.source !== "string" ||
        item.source.length > 8000 ||
        typeof item.passed !== "boolean"
      )
        throw Error("Invalid code exercise");
      out.programs[id] = { source: item.source, passed: item.passed };
    }
  if ("drafts" in value)
    for (const [id, body] of entries(value.drafts)) {
      if (!hasModule(id) || typeof body !== "string" || body.length > 10000)
        throw Error("Invalid project");
      out.drafts[id] = body;
    }
  if ("scores" in value)
    for (const [id, marks] of entries(value.scores)) {
      if (
        !hasModule(id) ||
        !Array.isArray(marks) ||
        marks.length !== 4 ||
        !marks.every((v) => [null, 0, 1, 2].includes(v))
      )
        throw Error("Invalid rubric");
      out.scores[id] = [...marks];
    }
  if ("attempts" in value)
    for (const [id, a] of entries(value.attempts)) {
      if (
        !findLesson(id) ||
        !record(a) ||
        !["checks", "hits", "tasks", "solved"].every((k) => validCount(a[k])) ||
        a.checks < a.hits ||
        a.tasks < a.solved ||
        typeof a.retry !== "boolean"
      )
        throw Error("Invalid answers");
      const { checks, hits, tasks, solved, retry } = a;
      out.attempts[id] = { checks, hits, tasks, solved, retry };
    }
  if (findLesson(value.last)) out.last = value.last;
  if (typeof value.track === "string" && Object.hasOwn(tracks, value.track))
    out.track = value.track;
  if (rates.includes(value.rate)) out.rate = value.rate;
  for (const flag of ["list", "large", "focus"])
    out[flag] = value[flag] === true;
  return out;
}
export function schedule(st, id, right, now = Date.now(), scenario = false) {
  const old = st.reviews[id];
  if (right && old && now < old.due) return;
  const stage = right ? Math.min(5, (old?.stage ?? 0) + 1) : 0;
  st.reviews[id] = { stage, due: now + [0, 1, 3, 7, 14, 30][stage] * 86400000 };
  // Keep a missed prompt in the same format. Alternate after success.
  if (right !== scenario) st.reviews[id].scenario = true;
}
export const due = (st, now = Date.now()) =>
  lessons
    .filter((l) => st.reviews[l.id]?.due <= now)
    .sort((a, b) => st.reviews[a.id].due - st.reviews[b.id].due);
export const toggle = (items, id) =>
  items.includes(id) ? items.filter((k) => k !== id) : [...items, id];
export const orderedLessons = (st) =>
  tracks[st.track].order.flatMap((m) => m.lessons);
export function resume(st) {
  const list = orderedLessons(st);
  const unfinished = (l) => !st.done.includes(l.id);
  const last = list.findIndex((l) => l.id === st.last);
  if (last !== -1) {
    if (unfinished(list[last])) return st.last;
    // Keep a learner in their chosen module, even when they began in the middle.
    const m = findModule(st.last);
    const next =
      m.lessons.slice(m.lessons.indexOf(list[last]) + 1).find(unfinished) ??
      m.lessons.find(unfinished);
    if (next) return next.id;
    const following = list.slice(last + 1).find(unfinished);
    if (following) return following.id;
  }
  return list.find(unfinished)?.id;
}
export function choices(l, applied = false) {
  const prompt = applied ? l.task : l;
  const options = [...prompt.distractors];
  const i = lessons.indexOf(l);
  options.splice(
    (i * 7 + Math.floor(i / 4) + (applied ? 2 : 1)) % 3,
    0,
    prompt.answer,
  );
  return options;
}
export function numericAnswer(raw) {
  const normalized = String(raw).replaceAll("−", "-").trim().replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(normalized))
    return null;
  const v = Number(normalized);
  return Number.isFinite(v) ? v : null;
}
export const matches = (actual, expected) =>
  actual !== null && Math.abs(actual - expected) < 1e-8;
export function recordAnswer(st, id, right, apply, now = Date.now()) {
  const a = (st.attempts[id] ??= {
    checks: 0,
    hits: 0,
    tasks: 0,
    solved: 0,
    retry: false,
  });
  if (apply) {
    a.tasks++;
    if (right) a.solved++;
    a.retry = !right;
  } else {
    a.checks++;
    if (right) a.hits++;
    schedule(st, id, right, now);
  }
}
export function totals(st) {
  const stats = Object.values(st.attempts);
  return {
    checks: stats.filter((v) => v.hits > 0).length,
    applied: stats.filter((v) => v.solved > 0).length,
    review: due(st).length,
    retry: stats.filter((v) => v.retry).length,
    trials: Object.values(st.trials).reduce((n, runs) => n + runs.length, 0),
  };
}
