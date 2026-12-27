import { modules, lessons, findModule } from "./study.js";
import { scenarios } from "./scenario-data.js";
import { workshops } from "./workshop-data.js";
import { methods } from "./methods.js";
import { parts } from "./cell-syllabus.js";
import { cases } from "./cases.js";
import { challenges } from "./challenges.js";
import { labs } from "./labs.js";
import { films } from "./films.js";
import plates from "./plates.json" with { type: "json" };
export const plain = (text) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("µ", "u")
    .replaceAll("₂", "2")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
export const alphabet = [...lessons].sort((a, b) =>
  a.term.localeCompare(b.term, "en"),
);
export function glossaryMatches(query, moduleId) {
  const words = plain(query).split(" ");
  return alphabet.filter(
    (l) =>
      (!moduleId || findModule(l.id).id === moduleId) &&
      words.every((word) =>
        plain(l.term + " " + l.definition + " " + l.title).includes(word),
      ),
  );
}

function catalog() {
  const index = [];
  function add(type, url, title, body = "", subtitle = "") {
    const name = plain(title);
    index.push({
      type,
      url,
      title,
      name,
      subtitle,
      text: name + " " + plain(body + " " + subtitle),
    });
  }
  for (const [url, title, summary] of [
    [
      "plan",
      "Study plan",
      "terms years pathways computer science engineering ecology",
    ],
    [
      "code",
      "Biology in code",
      "Programming JavaScript exercises editor tests algorithms",
    ],
    ["glossary", "Glossary", "definitions terminology vocabulary"],
    [
      "scenarios",
      "Scenario practice",
      "new unseen revisit independent applied reasoning explanations",
    ],
    ["practice", "Practice", "flashcards exercises problem sets retrieval"],
    ["labs/films", "Short films", "audio videos MP3 caption transcripts"],
    [
      "workshops",
      "Lab workshops",
      "Printable worksheets PDFs teaching notes guided trials",
    ],
    ["labs/trials", "Saved lab trials", "compare data experiment"],
    ["atlas", "Visual atlas", "drawings anatomy labels diagrams"],
    ["labs", "Labs & films", "interactive models videos audio"],
    ["projects", "Project workbook", "assignments capstones"],
    [
      "portfolio",
      "My biology portfolio",
      "final comparison reflection project years share peer review preview print",
    ],
    ["progress", "My progress", "notes review backup import export offline"],
    ["community", "Community", "questions ideas forum feedback"],
    ["saved", "Bookmarks & notes", "personal notebook favorite saved"],
  ])
    add("Guide", url, title, summary);
  add(
    "Guide",
    "math",
    "Math toolkit",
    "guided quantitative exercises calculation numeracy math methods",
  );
  for (const [id, m] of Object.entries(methods))
    add(
      "Method",
      "math/" + id,
      m.title,
      m.idea + " " + m.rule + " " + m.explain,
      m.group,
    );
  for (const m of modules) {
    add("Module", "module/" + m.id, m.title, m.blurb + " " + m.level);
    const c = challenges[m.id];
    add(
      "Exercise",
      "code/" + m.id,
      c.title,
      c.concept + " " + c.prompt + " JavaScript programming",
      m.title,
    );
    add("Project", "project/" + m.id, m.project, m.brief, m.title);
  }
  cases.forEach((c, i) =>
    add(
      "Case",
      "case/" + (i + 1),
      c.title,
      c.lead + " " + c.setup + " " + c.asks.flat().join(" "),
      "Term " + (i + 1) + " · " + c.theme,
    ),
  );
  for (const [id, w] of Object.entries(workshops))
    add(
      "Workshop",
      "workshop/" + id,
      w.title,
      w.question + " " + w.observe,
      labs[id].title,
    );
  for (const [id, lab] of Object.entries(labs))
    add(
      "Lab",
      "lab/" + id,
      lab.title,
      lab.intro + " " + lab.mode + " " + lab.fields.map((f) => f[0]).join(" "),
    );
  for (const f of films)
    add(
      "Film",
      "film/" + f.name,
      f.title,
      f.summary + " " + f.cues.map((c) => c[2]).join(" "),
    );
  add(
    "Atlas",
    "cell",
    "Inside an animal cell",
    "3D cutaway rotatable layers nucleus vesicle",
  );
  add(
    "Atlas",
    "cell/route",
    "Follow a protein",
    "3D cargo route secretion export",
  );
  add(
    "Atlas",
    "cell/route?view=2d",
    "Follow a protein in 2D",
    "illustrated route cell cargo vesicle Golgi low bandwidth",
  );
  add(
    "Atlas",
    "cell?view=2d",
    "Animal cell illustration",
    "2D cell six selectable parts",
  );
  for (const [id, p] of Object.entries(parts))
    add("Atlas", "cell/" + id, p.title + " in 3D", p.explanation);
  for (const p of plates) {
    add("Atlas", "atlas/" + p.id, p.title, p.alt + " " + p.summary);
    p.parts.forEach(([name, body], i) =>
      add("Atlas", "atlas/" + p.id + "/" + (i + 1), name, body, p.title),
    );
  }
  for (const l of lessons) {
    const m = findModule(l.id);
    add(
      "Lesson",
      "lesson/" + l.id,
      l.title,
      [
        l.body,
        l.term,
        l.definition,
        l.heading,
        l.detail,
        l.example,
        l.bridge,
        l.exercise,
        l.task.prompt,
        l.investigation.question,
      ].join(" "),
      m.title,
    );
    const q = scenarios[l.id];
    add("Scenario", "scenario/" + l.id, q.title, q.prompt, l.title);
    add("Term", "glossary/" + l.id, l.term, l.definition, l.title);
  }
  return index;
}
let entries;
export function searchCourse(query, type = "") {
  entries ??= catalog();
  const q = plain(query),
    words = q.split(" ");
  const matches = entries.filter(
    (e) => (!type || type === e.type) && words.every((w) => e.text.includes(w)),
  );
  if (!q) return matches;
  const score = (e) =>
    (e.name === q ? 200 : 0) +
    (e.name.startsWith(q) ? 60 : 0) +
    (e.name.includes(q) ? 30 : 0) +
    words.filter((w) => e.name.split(" ").includes(w)).length * 10 +
    Number(e.type === "Lesson");
  return matches.sort((a, b) => score(b) - score(a));
}
