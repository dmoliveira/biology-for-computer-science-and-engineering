import { scenarioStats } from "./scenario-data.js";
import { workshops, workshopIds } from "./workshop-data.js";
import { mathStats } from "./math-state.js";
import { reviewDays } from "./resources.js";
import {
  modules,
  lessons,
  findLesson,
  findModule,
  due,
  totals,
} from "./study.js";
import { art, icon, esc, num } from "./ui.js";
import { labs } from "./labs.js";
import { cases } from "./cases.js";
import { challenges } from "./challenges.js";
import { trialLinks } from "./projects.js";
import { pathCard } from "./paths.js";
import "./dashboard.css";

const nav = (url, symbol, title) =>
  `<a class="side-link" href="#${url}">${icon(symbol)}${esc(title)}${icon("ChevronRight", 16)}</a>`;
function reviewPanel(st) {
  const math = mathStats(st),
    scenarios = scenarioStats(st);
  const queue = due(st),
    upcoming = reviewDays(st),
    { retry } = totals(st);
  return `<div class="panel dash-review">
 <div class="eyebrow">${icon("CalendarDays", 16)} Spaced review</div>
 <h2>${queue.length ? queue.length + " due now" : "No checks due"}</h2>
 ${queue.length ? `<a href="#review" class="btn primary">Review ${queue.length} due ${icon("ArrowRight", 16)}</a>` : ""}
 ${
   upcoming.length
     ? `<div class="review-dates">${upcoming
         .slice(0, 5)
         .map(
           ([day, n]) =>
             `<div><time>${day}</time><span>${n} check${n > 1 ? "s" : ""}</span></div>`,
         )
         .join("")}</div>`
     : ""
 }
 <p>Concept checks and new scenarios alternate after 1, 3, 7, 14 and then 30 days. A missed check returns immediately.</p>
 ${retry ? nav("practice/apply/retry", "RotateCcw", "Retry " + retry + " application" + (retry === 1 ? "" : "s")) : ""}
 ${nav("practice", "Brain", "Practice by topic")}
 ${nav("scenarios", "Target", "Scenarios · " + scenarios.independent + " / " + scenarios.total + " independent")}
 ${scenarios.revisit ? nav("scenarios/again", "RotateCcw", "Revisit " + scenarios.revisit + " scenario" + (scenarios.revisit === 1 ? "" : "s")) : ""}${nav("math", "Calculator", "Math toolkit · " + math.solved + " / " + math.total)}</div>`;
}
function backups() {
  return `<div class="panel backups" id="backups" tabindex="-1"><div class="eyebrow">${icon("Download", 16)} Study data</div>
 <h2>Keep a copy</h2>
 <p>Your work stays in this browser. Export a JSON backup before changing devices or clearing site data. Import replaces your current progress after confirmation.</p>
 <button class="btn primary" data-export>${icon("Download", 17)} Export backup</button>
 <button class="btn secondary" data-import>${icon("Upload", 17)} Import backup</button>
 <input id="file" type="file" hidden accept=".json,application/json">
 <p>Your Markdown journal collects notes, workshops, projects, portfolio drafts, code and results for reading. Keep both files private.</p>
 <button class="text-btn" data-journal>${icon("NotebookText", 17)} Download journal</button>
 </div>`;
}
function moduleStats(m, st) {
  const n = m.lessons.filter((l) => st.done.includes(l.id)).length;
  return `<a class="progressline" href="#module/${m.id}">${art(m)}<span>${esc(m.title)}${st.projects.includes(m.id) ? " · Project ✓" : ""}
 <progress value="${n}" max="${m.lessons.length}" aria-label="${esc(m.title)}"></progress></span>${n}/${m.lessons.length}${icon("ChevronRight", 17)}</a>`;
}
const metrics = (st) => {
  const { checks, applied } = totals(st);
  return [
    ["Learn", "BookOpen", st.done.length, "Lessons", lessons.length],
    ["practice", "Brain", checks, "Concepts solved", lessons.length],
    ["practice", "Calculator", applied, "Applications solved", lessons.length],
    [
      "code",
      "CodeXml",
      Object.values(st.programs).filter((x) => x.passed).length,
      "Programs passing",
      modules.length,
    ],
    [
      "projects",
      "ClipboardList",
      st.projects.length,
      "Projects",
      modules.length,
    ],
    [
      "plan",
      "Map",
      Object.values(st.investigations).filter((x) => x.done).length,
      "Case studies",
      cases.length,
    ],
  ]
    .map(
      ([
        url,
        symbol,
        n,
        title,
        max,
      ]) => `<a href="#${url.toLowerCase()}">${icon(symbol, 19)}
 <strong>${n}<small> / ${max}</small></strong><span>${title}</span></a>`,
    )
    .join("");
};
export function progress(st) {
  return `<section class="wrap page dashboard">
 <div class="eyebrow">Study dashboard</div><h1>My progress</h1>
 ${pathCard(st)}
 <div class="dash-links">
 ${nav("plan", "Map", "Change path")}${nav("saved", "BookMarked", "Bookmarks & notes")}
 ${nav("portfolio", "BookMarked", "My portfolio")}
 <button class="text-btn" data-jump="backups">${icon("Download", 17)} Back up my work</button>
 <button class="text-btn" data-jump="offline">${icon("CloudDownload", 17)} Study offline</button></div>
 <h2>Across the course</h2>
 <div class="metrics">${metrics(st)}</div>
 <p class="small">Solved counts include each problem once, even if you repeat it. Lesson and project completion are yours to mark.</p>
 <div class="columns"><div><h2>Course modules</h2>${modules.map((m) => moduleStats(m, st)).join("")}
 </div><aside>${reviewPanel(st)}
 ${nav("workshops", "ClipboardList", Object.values(st.workshops).filter((w) => w.done).length + " / " + workshopIds.length + " workshops")}
 ${nav("saved", "FlaskConical", totals(st).trials + " saved lab trials")}
 ${backups()}<div id="offline" tabindex="-1"></div>
 </aside></div></section>`;
}
const notebookCard = (url, title, body) =>
  `<a class="panel note" href="#${url}"><h3>${esc(title)}</h3><p>${esc(body)}</p></a>`;
export function bookmarks(st, card) {
  const saved = st.saved.map(findLesson).filter(Boolean),
    notes = lessons.filter((l) => st.notes[l.id]);
  const projects = modules.filter(
    (m) => st.drafts[m.id] || st.scores[m.id] || st.projects.includes(m.id),
  );
  const code = modules.filter((m) => st.programs[m.id]);
  const runs = Object.entries(st.trials).filter(([, v]) => v.length);
  const reports = Object.keys(st.investigations);
  const section = (id, title, count, html) =>
    `<section id="${id}" tabindex="-1"><h2>${title}<small>${count}</small></h2>${html}</section>`;
  return `<section class="wrap page notebook">
 <div class="intro"><div class="eyebrow">My library</div><h1>Bookmarks &amp; notes</h1><p>Keep lessons and modules with the bookmark button. Your notes, lab trials, code and project work are collected below.</p></div>
 <div class="actions">${st.saved.length ? '<a class="btn primary" href="#practice/mixed/saved">Practice bookmarks ' + icon("ArrowRight", 16) + "</a>" : ""}
 <button class="btn secondary" data-journal>${icon("Download", 16)} Download journal</button></div>
 <div class="jump-list">${[
   ["favorites", "Bookmarks"],
   ["written", "Notes"],
   ["results", "Lab trials"],
   ["worksheets", "Workshops"],
   ["portfolio", "Projects"],
   ["scripts", "Code"],
   ["cases", "Cases"],
 ]
   .map(([id, title]) => `<button data-jump="${id}">${title}</button>`)
   .join("")}</div>
 ${section(
   "favorites",
   "Bookmarks",
   st.saved.length,
   st.saved.length
     ? `<div class="cards">${modules
         .filter((m) => st.saved.includes(m.id))
         .map(card)
         .join("")}</div>` +
         saved
           .map(
             (l) =>
               `<div class="lessonrow"><a href="#lesson/${l.id}"><span>${num(findModule(l.id).number)}</span>${esc(l.title)}${icon("ChevronRight", 18)}</a><button class="book icon" data-save="${l.id}" aria-pressed="true" aria-label="Remove bookmark for ${esc(l.title)}">${icon("Bookmark", 19)}</button></div>`,
           )
           .join("")
     : '<p>No bookmarks yet. <a href="#learn">Explore the modules</a>.</p>',
 )}
 ${section("written", "My notes", notes.length, notes.map((l) => notebookCard("lesson/" + l.id, l.title, st.notes[l.id])).join("") || "<p>Write a prediction or a question in any lesson to see it here.</p>")}
 ${section("results", "Lab trials", totals(st).trials, runs.map(([id, list]) => `<details><summary>${labs[id].title} · ${list.length}</summary>${trialLinks(id, st)}${nav("lab/" + id, "FlaskConical", "Compare and export trials")}</details>`).join("") || '<p>Use Save trial in any <a href="#labs">interactive lab</a> to record its settings.</p>')}
 ${section(
   "worksheets",
   "Lab workshops",
   Object.keys(st.workshops).length,
   workshopIds
     .filter((id) => st.workshops[id])
     .map((id) =>
       nav(
         "workshop/" + id,
         st.workshops[id].done ? "CircleCheck" : "PencilLine",
         workshops[id].title,
       ),
     )
     .join("") ||
     '<p>Compare two runs in a <a href="#workshops">guided workshop</a>.</p>',
 )}
 ${section("portfolio", "Project reports", projects.length, projects.map((m) => nav("project/" + m.id, st.projects.includes(m.id) ? "CircleCheck" : "PencilLine", m.project)).join("") || '<p>Open the <a href="#projects">project workbook</a> to begin a report.</p>')}
 ${section("scripts", "Code drafts", code.length, code.map((m) => nav("code/" + m.id, st.programs[m.id].passed ? "CircleCheck" : "CodeXml", challenges[m.id].title)).join("") || '<p>Edit a function in <a href="#code">Biology in code</a>.</p>')}
 ${section("cases", "Case studies", reports.length, reports.map((id) => nav("case/" + id, st.investigations[id].done ? "CircleCheck" : "PencilLine", cases[id - 1].title)).join("") || '<p>Find a case at the end of each term in the <a href="#plan">study plan</a>.</p>')}
 </section>`;
}
