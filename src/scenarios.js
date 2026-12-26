import {
  modules,
  lessons,
  findLesson,
  findModule,
  orderedLessons,
} from "./study.js";
import {
  scenarios,
  scenarioChoices,
  scenarioMarks,
  needsAnother,
  scenarioStats,
  recordScenario,
} from "./scenario-data.js";
import { art, esc, icon, num } from "./ui.js";

const filters = [
  ["", "All scenarios", () => true],
  ["new", "Unseen", (n) => !n],
  ["again", "Revisit", needsAnother],
  ["independent", "Independent", (n) => n === 3],
];
export function scenarioIndex(st, mode = "") {
  const filter = filters.find((f) => f[0] === mode);
  if (!filter) return;
  const stats = scenarioStats(st);
  const shown = modules.filter((m) =>
    m.lessons.some((l) => filter[2](st.scenarios[l.id])),
  );
  const list = shown
    .map((m) => {
      const subset = m.lessons.filter((l) => filter[2](st.scenarios[l.id]));
      const sub = scenarioStats(st, m.lessons);
      return `<section class="scenario-group panel" tabindex="-1" id="scenarios-${m.id}">
   <div class="scenario-topic">${art(m)}<div><div class="eyebrow">Module ${num(m.number)}</div><h2>${esc(m.title)}</h2></div>
   <span>${sub.independent} / ${sub.total} independent</span></div>
   <div class="scenario-list">${subset
     .map((l) => {
       const q = scenarios[l.id],
         mark = st.scenarios[l.id] || 0;
       return `<a href="#scenario/${l.id}" class="scenario-item mark-${mark}"><span><b>${esc(q.title)}</b><small>${esc(l.title)}</small></span><span class="scenario-status">${mark ? scenarioMarks[mark] : ""}${icon(mark === 3 ? "CircleCheck" : needsAnother(mark) ? "RotateCcw" : "ArrowRight", 17)}</span></a>`;
     })
     .join("")}</div>
   </section>`;
    })
    .join("");
  const next =
    orderedLessons(st).find((l) => !st.scenarios[l.id]) ??
    lessons.find((l) => !st.scenarios[l.id]);
  return `<section class="wrap page scenario-index">
 <a class="crumb" href="#practice">${icon("ChevronLeft", 16)} Practice</a>
 <div class="intro"><div class="eyebrow">One new setting per lesson</div><h1>Scenario practice</h1>
 <p>Apply a familiar idea to a different situation. Each choice has its own explanation. Solve a scenario on the first try of a visit to mark it independent.</p></div>
 <div class="scenario-overview">
 <div><h2>${stats.independent} of ${stats.total} independent</h2><progress value="${stats.independent}" max="${stats.total}" aria-label="Scenarios solved independently"></progress>
 <p>${stats.unseen} unseen · ${stats.revisit} to revisit</p></div>
 <a class="btn primary" href="${next ? "#scenario/" + next.id : stats.revisit ? "#scenarios/again" : "#practice/scenarios/path"}">${next ? "Try an unseen scenario" : stats.revisit ? "Revisit scenarios" : "Practice six"} ${icon("ArrowRight", 17)}</a>
 </div>
 <nav class="media-filters" aria-label="Filter scenarios">${filters.map(([key, title]) => `<a href="#scenarios${key ? "/" + key : ""}" ${key === mode ? 'aria-current="page"' : ""}>${title}</a>`).join("")}</nav>
 ${
   shown.length > 1
     ? `<details class="scenario-jump"><summary>Jump to a module</summary>
 <div>${shown.map((m) => `<button data-jump="scenarios-${m.id}"><span>${num(m.number)}</span>${esc(m.title)}</button>`).join("")}</div></details>`
     : ""
 }
 <div class="scenario-groups">${list || '<div class="panel"><h2>No scenarios in this group</h2><p><a href="#scenarios">Browse all scenarios</a> or <a href="#practice">build a practice session</a>.</p></div>'}</div>
 </section>`;
}

function table(rows) {
  if (!rows) return "";
  const cell = (tag, value, scope = "") =>
    "<" +
    tag +
    (scope ? ' scope="' + scope + '"' : "") +
    ">" +
    esc(String(value)) +
    "</" +
    tag +
    ">";
  return `<div class="case-data"><table><caption>Illustrative data</caption>
 <thead><tr>${rows[0].map((v) => cell("th", v, "col")).join("")}</tr></thead>
 <tbody>${rows
   .slice(1)
   .map(
     (row) =>
       `<tr>${row.map((v, i) => (i ? cell("td", v) : cell("th", v, "row"))).join("")}</tr>`,
   )
   .join("")}</tbody></table></div>`;
}

export function scenarioQuestion(l, review = false) {
  const q = scenarios[l.id];
  return `<section class="quiz panel dilemma" data-scenario="${l.id}" ${review ? "data-scheduled" : ""}>
 <div class="eyebrow">${icon("Lightbulb", 16)} ${review ? "Scenario review" : "Choose an explanation"}</div>
 <h2>${esc(q.prompt)}</h2>${table(q.table)}
 <div class="scenario-options">${scenarioChoices(l.id)
   .map(
     (option, i) =>
       `<button type="button" data-decision="${[q.correct, ...q.errors].indexOf(option)}"><span>${"ABC"[i]}</span><b>${esc(option[0])}</b></button>`,
   )
   .join("")}</div>
 <p role="status"></p>
 <details hidden><summary>Compare all three choices</summary><div class="choice-reasons"></div></details>
 </section>`;
}

export function scenarioPage(st, id) {
  const l = findLesson(id);
  if (!l) return;
  const m = findModule(id),
    q = scenarios[id],
    mark = st.scenarios[id] || 0;
  const chosen = orderedLessons(st);
  const order = chosen.includes(l) ? chosen : lessons;
  const next = order[order.indexOf(l) + 1];
  return `<section class="wrap page scenario-page">
 <a class="crumb" href="#scenarios">${icon("ChevronLeft", 16)} All scenarios</a>
 <div class="scenario-columns">
 <div><div class="eyebrow">${esc(m.title)} · Scenario ${num(lessons.indexOf(l) + 1)}</div><h1>${esc(q.title)}</h1>
 ${scenarioQuestion(l)}
 <div class="actions"><button data-new-try hidden class="btn secondary">${icon("RotateCcw", 17)} Try again</button>
 <a href="${next ? "#scenario/" + next.id : "#scenarios"}" class="btn primary">${next ? "Next scenario" : "All scenarios"} ${icon("ArrowRight", 17)}</a></div>
 </div>
 <aside class="panel scenario-more">
 ${art(m)}
 <div class="eyebrow">From the lesson</div>
 <a class="side-link" href="#lesson/${id}">${esc(l.title)}${icon("ArrowRight", 16)}</a>
 <div class="scenario-outcome" data-outcome>${outcome(mark)}</div>
 <button class="text-btn" data-copy-scenario>${icon("Link2", 16)} Copy question link</button>
 <a class="text-btn" href="#practice/scenarios/${m.id}">${icon("Dices", 16)} Practice this module</a>
 <p class="small">Your answers stay in this browser. The link shares the question alone.</p>
 </aside></div></section>`;
}
const outcome = (n) =>
  icon(n === 3 ? "CircleCheck" : "Target", 18) + scenarioMarks[n];
export function assessScenario(node, st) {
  const host = node.closest("[data-scenario]");
  if (!host || host.dataset.resolved || node.disabled) return;
  const id = host.dataset.scenario,
    q = scenarios[id];
  const choice = [q.correct, ...q.errors][Number(node.dataset.decision)];
  if (!choice) return;
  const right = choice === q.correct,
    first = !host.dataset.tried;
  host.dataset.tried = "true";
  recordScenario(st, id, right, first, host.hasAttribute("data-scheduled"));
  const msg = host.querySelector("[role=status]");
  msg.textContent = (right ? "Correct. " : "Try again. ") + choice[1];
  msg.className = "feedback " + (right ? "good" : "retry");
  node.disabled = true;
  node.classList.add(right ? "right" : "wrong");
  const page = host.closest(".scenario-page");
  if (page)
    page.querySelector("[data-outcome]").innerHTML = outcome(st.scenarios[id]);
  if (right) {
    host.dataset.resolved = "true";
    host.querySelectorAll("button").forEach((b) => (b.disabled = true));
    host.querySelector(".choice-reasons").innerHTML = [q.correct, ...q.errors]
      .map(
        ([label, why], i) =>
          `<div><h3>${icon(i ? "CircleHelp" : "CircleCheck", 17)} ${esc(label)}</h3><p>${esc(why)}</p></div>`,
      )
      .join("");
    host.querySelector("details").hidden = false;
    if (page) page.querySelector("[data-new-try]").hidden = false;
  }
  return { id, right, first, resolved: right };
}
