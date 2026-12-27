import source from "../docs/workbook.md?raw";
import { art, num, icon, esc, repo } from "./ui.js";
import { runLink } from "./trials.js";
import { modules, tracks } from "./study.js";
import { labs } from "./labs.js";
import { download } from "./files.js";
import {
  blockHTML,
  readWorkbook,
  projectReport,
  learningJournal,
  labPath,
  projectLabs,
  markSummary,
  runSummary,
} from "./workbook.js";
import "./projects.css";

const { sections, fieldStudy, rubric } = readWorkbook(source);
export function nextModule(m, st) {
  const { order } = tracks[st.track];
  const i = order.indexOf(m);
  return i < 0 ? null : order[i + 1];
}
export function projectState(m, st) {
  if (st.projects.includes(m.id)) return "Complete";
  if (st.drafts[m.id] || st.scores[m.id]) return "In progress";
  return "Start project";
}
export function projectIndex(st) {
  return `<section class="wrap page"><a class="crumb" href="#learn">${icon("ChevronLeft", 16)} Learn</a>
 <div class="intro"><div class="eyebrow">Project workbook · ${st.projects.length} of ${modules.length} complete</div><h1>Build a biology portfolio</h1>
 <p>Turn each module into a small investigation. Keep your predictions, evidence and revisions together. Print a worksheet or download your project as a Markdown report.</p></div>
 <div class="actions"><a class="btn primary" href="#portfolio">${icon("BookMarked", 17)} My portfolio</a><button data-journal class="btn secondary">${icon("Download", 17)} Private journal</button><a class="btn secondary" href="${repo}/blob/main/docs/workbook.md">All briefs ${icon("ArrowUpRight", 16)}</a></div>
 <div class="cards project-index">${modules
   .map(
     (m) => `<a class="panel" href="#project/${m.id}">
 <div class="muted-row"><span>Project ${num(m.number)}</span><span>${projectState(m, st)} ${icon(st.projects.includes(m.id) ? "CircleCheck" : "ArrowUpRight", 16)}</span></div>
 ${art(m)}<h2>${esc(m.project)}</h2><p>${esc(m.title)} · ${m.elective ? "Elective" : m.level}</p>
 </a>`,
   )
   .join("")}</div></section>`;
}
export function trialLinks(id, st, m) {
  return (st.trials[id] || [])
    .map(
      (t, i) =>
        `<a class="trial-link" href="${m ? runLink(id, t).replace("?", "/project-" + m.id + "?") : runLink(id, t)}"><strong>${icon("RotateCcw", 15)} Trial ${i + 1}</strong><span>${esc(runSummary(id, t))}</span></a>`,
    )
    .join("");
}
function projectTasks(s, m) {
  return `<div class="project-steps">${s.paragraphs.map((p) => blockHTML(p, m)).join("")}
 ${s.tasks.map(([k, text], i) => (i === 0 ? `<details><summary>Check your prediction</summary>${blockHTML("Check " + text, m)}</details>` : `<div class="task"><div class="eyebrow">${k === "Extend" ? "Go further" : "What to submit"}</div>${blockHTML(k + " " + text, m)}</div>`)).join("")}</div>`;
}
export function projectPage(m, st) {
  const complete = st.projects.includes(m.id),
    next = nextModule(m, st),
    marks = st.scores[m.id];
  return `<section class="wrap page workbook">
 <a class="crumb" href="#projects">${icon("ChevronLeft", 16)} All projects</a>
 <div class="intro"><div class="eyebrow">Project ${num(m.number)} · ${esc(m.title)}</div><h1>${esc(m.project)}</h1><p>${esc(m.brief)}</p></div>
 <div class="report-shortcuts"><button class="text-btn" data-jump="report">${icon("PencilLine", 16)} My report</button><a class="text-btn" href="${labPath(m.lab, m)}">${icon("FlaskConical", 16)} Open lab</a></div>
 <div class="columns"><article><h2>Investigation</h2>
 ${projectTasks(sections[m.number - 1], m)}
 ${m.id === "data" ? `<h2>${fieldStudy.title}</h2>${projectTasks(fieldStudy, m)}` : ""}
 <section class="report-writing" id="report" tabindex="-1"><h2><label for="draft">My report</label></h2>
 <p>Describe your prediction, show a calculation or observation, then revisit your assumptions. What result would change your mind?</p>
 <textarea id="draft" rows="10" maxlength="10000" aria-describedby="draft-help" placeholder="My prediction…&#10;&#10;Evidence and units…&#10;&#10;What changed…">${esc(st.drafts[m.id] || "")}</textarea>
 <div class="print-draft">${esc(st.drafts[m.id] || "")}</div>
 <div class="muted-row" id="draft-help"><span>Saved in this browser</span><span id="draft-length">${st.drafts[m.id]?.length || 0} / 10,000</span></div></section>
 <section class="rubric"><h2>Self-assessment</h2>
 <p>Score each row from 0 to 2. Give yourself one point for partial evidence and two for meeting the full description. Revise the lowest-scoring part before sharing.</p>
 ${rubric.map(([title, rule], i) => `<div><label for="score-${i}"><strong>${esc(title)}</strong><span>${esc(rule)}</span></label><select id="score-${i}" data-mark="${i}">${["Not scored", "0 · Missing", "1 · Partial", "2 · Complete"].map((label, n) => `<option value="${n === 0 ? "" : n - 1}" ${marks?.[i] === n - 1 ? "selected" : ""}>${label}</option>`).join("")}</select></div>`).join("")}
 <output id="score-total">${markSummary(marks)}</output></section>
 <div class="actions"><button class="btn primary" data-project="${m.id}">${complete ? "✓ Project complete · Undo" : "Mark project complete"}</button>
 ${next ? `<a class="btn secondary" href="#module/${next.id}">Next · ${next.title} ${icon("ArrowRight", 17)}</a>` : `<a class="btn secondary" href="#plan">Study paths ${icon("ArrowRight", 17)}</a>`}</div></article>
 <aside>
 <div class="panel report-tools"><h2>Project tools</h2>
 <button data-jump="report" class="side-link">${icon("PencilLine")} Write my report ${icon("ChevronRight", 16)}</button>
 <a href="#code/${m.id}" class="side-link">${icon("CodeXml")} JavaScript exercise ${icon("ChevronRight", 16)}</a>
 <a href="#module/${m.id}" class="side-link">${icon("BookOpen")} Module lessons ${icon("ChevronRight", 16)}</a>
 <button data-print class="side-link">${icon("FileText")} Print worksheet ${icon("ChevronRight", 16)}</button>
 <p>Downloads include your draft, scores and saved trials from the labs below. Only you choose what to share.</p>
 <button data-report class="btn primary">${icon("Download", 17)} Download report</button></div>
 <div class="panel related-trials"><h2>Lab notebook</h2><p>Save a trial in a lab to attach it here. Open a saved trial to repeat it.</p>${projectLabs(
   m,
 )
   .map(
     (id) =>
       `<a class="side-link" href="${labPath(id, m)}">${icon("FlaskConical")} ${labs[id].title} ${icon("ArrowRight", 16)}</a>${trialLinks(id, st, m)}`,
   )
   .join("")}</div>
 <a href="#portfolio" class="side-link">${icon("BookMarked")} Build my portfolio ${icon("ArrowRight", 16)}</a>
 <a href="#community/${m.id}" class="side-link">${icon("Users")} Ask for peer review ${icon("ArrowRight", 16)}</a>
 </aside></div></section>`;
}
export function mountProject(host, m, getState, save) {
  const $ = (s) => host.querySelector(s);
  $("#draft").oninput = (e) => {
    const st = getState(),
      body = e.target.value;
    if (body) st.drafts[m.id] = body;
    else delete st.drafts[m.id];
    $("#draft-length").textContent = body.length + " / 10,000";
    $(".print-draft").textContent = body;
    save();
  };
  for (const el of host.querySelectorAll("[data-mark]"))
    el.onchange = () => {
      const st = getState(),
        marks = st.scores[m.id] ?? Array(4).fill(null);
      marks[+el.dataset.mark] = el.value === "" ? null : +el.value;
      if (marks.every((v) => v === null)) delete st.scores[m.id];
      else st.scores[m.id] = marks;
      $("#score-total").textContent = markSummary(marks);
      save();
    };
  $("[data-print]").onclick = () => window.print();
  $("[data-report]").onclick = async () =>
    download(
      "lifestack-" + m.id + "-report.md",
      await projectReport(m, getState(), rubric),
      "text/markdown;charset=utf-8",
    );
}
export async function exportJournal(st) {
  download(
    "lifestack-journal.md",
    await learningJournal(st, rubric),
    "text/markdown;charset=utf-8",
  );
}
