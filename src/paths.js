import {
  modules,
  terms,
  findLesson,
  labFor,
  findModule,
  tracks,
  resume,
  orderedLessons,
} from "./study.js";
import { cases } from "./cases.js";
import { challenges } from "./challenges.js";
import { workshops, workshopFor } from "./workshop-data.js";
import { labs } from "./labs.js";
import { icon, esc, num, art } from "./ui.js";
import { courseURL } from "./workbook.js";
import { download, csv } from "./files.js";

export function weeklyRows(track) {
  const selected = tracks[track].order;
  const rows = [
    [
      "Module",
      "Term",
      "Type",
      "Module week",
      "Activity",
      "Reading or brief",
      "Related work",
      "Related link",
      "Optional workshop",
      "Workshop link",
    ],
  ];
  for (const m of selected) {
    const row = (week, title, route, theme, more, workshop) => [
      m.title,
      m.term,
      m.elective ? "Elective" : "Main",
      week,
      title,
      courseURL + "#" + route,
      theme,
      courseURL + "#" + more,
      workshop ? workshops[workshop].title : "",
      workshop ? courseURL + "#workshop/" + workshop : "",
    ];
    for (const [i, l] of m.lessons.entries()) {
      const lab = i === 5 && labFor(l);
      rows.push(
        row(
          i + 1,
          l.title,
          "lesson/" + l.id,
          lab ? labs[lab].title : "Practice",
          lab ? "lab/" + lab + "/" + l.id : "practice/mixed/" + m.id,
          workshopFor(l),
        ),
      );
    }
    rows.push(
      row(
        7,
        m.project,
        "project/" + m.id,
        challenges[m.id].title,
        "code/" + m.id,
      ),
    );
  }
  return rows;
}
export function pathSummary(st) {
  const ordered = orderedLessons(st),
    done = ordered.filter((l) => st.done.includes(l.id)).length;
  return {
    title: tracks[st.track].title,
    done,
    total: ordered.length,
    next: findLesson(resume(st)),
  };
}
export function pathCard(st) {
  const { title, done, total, next } = pathSummary(st);
  return `<div class="panel path-card"><div><div class="eyebrow">${title} · ${done} / ${total} lessons</div>
 <h2>${next ? esc(next.title) : "Every lesson on this path is complete"}</h2>
 <progress aria-label="Lessons on this path" value="${done}" max="${total}"></progress>
 <p>${next ? findModule(next.id).title + " · Lesson " + (findModule(next.id).lessons.indexOf(next) + 1) : "Choose a project or revisit the questions you found difficult."}</p></div>
 <a class="btn primary" href="${next ? "#lesson/" + next.id : "#projects"}">${next ? (done || st.last ? "Continue" : "Start path") : "Projects"}${icon("ArrowRight", 17)}</a></div>`;
}
const chip = (
  m,
  st,
) => `<a class="term-module" href="#module/${m.id}"><span>${num(m.number)}</span>
 <div>${m.title}${m.elective ? " <small>Elective</small>" : ""}</div>
 <small>${m.lessons.filter((l) => st.done.includes(l.id)).length}/${m.lessons.length}</small>${icon("ChevronRight", 16)}</a>`;
function pathDetails(st) {
  const { order } = tracks[st.track];
  return `${pathCard(st)}
 <div class="path-cut"><p>${esc(tracks[st.track].summary)}</p><button class="text-btn" data-weeks>${icon("Download", 16)} Weekly plan CSV</button></div>
 ${st.track === "course" ? "" : `<div class="path-order">${order.map((m) => chip(m, st)).join("")}</div>`}`;
}
export function plan(st) {
  return `<section class="wrap page planner">
 <div class="intro"><div class="eyebrow">Study plan</div><h1>Choose a learning path</h1>
 <p>Start with any background. Your path sets the order of lessons and the topics in Practice. You can switch at any time and keep your progress across the course.</p></div>
 <div class="paths" role="group" aria-label="Learning path">${Object.entries(
   tracks,
 )
   .map(
     (
       [id, t],
       i,
     ) => `<button data-path="${id}" aria-pressed="${id === st.track}">
 ${icon(["BookOpen", "CodeXml", "SlidersHorizontal", "Microscope"][i], 22)}<span>${t.title}<small>${t.order.length} modules</small></span>${icon("CircleCheck", 17)}</button>`,
   )
   .join("")}</div>
 <div id="selected-path">${pathDetails(st)}</div>
 <h2>How to spend seven weeks</h2>
 <div class="panel cadence"><div><h3>Weeks 1–5</h3><p>Read one lesson each week. Follow a source, work the two checks and write your own explanation before opening the solution.</p></div><div><h3>Week 6</h3><p>Complete the sixth lesson. Try a <a href="#workshops">guided workshop</a> or predict a lab outcome, change one input and compare three saved trials. Try the module’s code exercise.</p></div><div><h3>Week 7</h3><p>Finish the project, score it against the rubric and ask for a critique. Keep a revision and revisit due questions.</p></div></div>
 <h2>Eight terms over four years</h2>
 <p class="syllabus-lead">Each 14-week term pairs two main modules with an elective. Finish with a case study that brings the ideas together. In the optional fourth year you’ll use evidence from cells, ponds, flowers and birds to test competing explanations.</p>
 <div class="term-grid">${terms
   .map(
     (
       group,
       i,
     ) => `<section class="panel term-panel"><div class="eyebrow">Year ${1 + Math.floor(i / 2)} · Term ${i + 1}</div><h3>${cases[i].theme}</h3>
 ${group.map((m) => chip(m, st)).join("")}
 <a class="case-link" href="#case/${i + 1}">${art(cases[i])}<span><small>${st.investigations[i + 1]?.done ? "Completed case" : "Case study"}</small>${cases[i].title}</span>${icon("ArrowRight", 18)}</a></section>`,
   )
   .join("")}</div>
 <section class="strip"><div><h2>Final portfolio</h2><p>Choose a project from each year you studied. Revisit an early model with a later technique. What changes when you compare their assumptions?</p></div><a class="btn primary" href="#portfolio">Build my portfolio ${icon("ArrowRight", 17)}</a><a class="btn secondary" href="#projects">Project workbook</a></section>
 </section>`;
}
export function mountPlan(host, getState, save) {
  host.querySelectorAll("[data-path]").forEach(
    (b) =>
      (b.onclick = () => {
        const st = getState();
        st.track = b.dataset.path;
        save();
        host
          .querySelectorAll("[data-path]")
          .forEach((el) => el.setAttribute("aria-pressed", String(el === b)));
        host.querySelector("#selected-path").innerHTML = pathDetails(st);
      }),
  );
  host.onclick = (e) => {
    if (e.target.closest("[data-weeks]")) {
      const id = getState().track;
      download(
        "lifestack-" + id + "-schedule.csv",
        csv(weeklyRows(id)),
        "text/csv;charset=utf-8",
      );
    }
  };
}
export function casePage(id, st) {
  const c = cases[id - 1],
    record = st.investigations[id];
  return `<section class="wrap page case-page">
 <a class="crumb" href="#plan">${icon("ChevronLeft", 16)} Study plan</a>
 <div class="modulehead"><div class="intro"><div class="eyebrow">Term ${id} case study · ${c.theme}</div><h1>${c.title}</h1><p>${esc(c.lead)}</p></div>${art(c)}</div>
 <div class="columns"><article>
 <h2>Read the evidence</h2><p>${esc(c.setup)}</p>
 <div class="table-wrap" tabindex="0" role="region" aria-label="Case observations"><table><caption>Simulated observations · Term ${id}</caption>
 <thead><tr>${c.columns.map((s) => `<th scope="col">${esc(s)}</th>`).join("")}</tr></thead>
 <tbody>${c.rows.map((row) => `<tr>${row.map((v) => `<td>${esc(String(v))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
 <div class="actions"><button class="text-btn" data-observations>${icon("Download", 16)} Download CSV</button><button class="text-btn" data-jump="response">${icon("PencilLine", 16)} My analysis</button></div>
 ${c.asks
   .map(
     (
       [title, q, a],
       i,
     ) => `<section class="case-ask"><h2><span>${i + 1}</span>${esc(title)}</h2>
 <p>${esc(q)}</p><details><summary>Compare your reasoning</summary><p>${esc(a)}</p></details></section>`,
   )
   .join("")}
 <section id="response" tabindex="-1"><h2><label for="case-notes">My analysis</label></h2>
 <p>${esc(c.deliver)}</p>
 <textarea id="case-notes" maxlength="8000" rows="8" placeholder="My first prediction, results, limitations and revision…">${esc(record?.body || "")}</textarea>
 <div class="print-draft">${esc(record?.body || "")}</div><p class="small">Saved in this browser and included in your journal.</p></section>
 <div class="actions"><button class="btn primary" data-case>${record?.done ? "✓ Case complete · Undo" : "Mark case complete"}</button><button class="btn secondary" data-journal>${icon("Download", 17)} Journal</button></div>
 </article><aside><div class="panel"><div class="eyebrow">Review the ideas</div>
 ${c.lessons.map((k) => `<a class="side-link" href="#lesson/${k}">${icon("BookOpen", 17)} ${esc(findLesson(k).title)} ${icon("ChevronRight", 16)}</a>`).join("")}
 <a class="side-link" href="#lab/${c.lab}/case-${id}">${icon("FlaskConical", 17)} ${labs[c.lab].title} ${icon("ChevronRight", 16)}</a>
 <p class="small">The data in this case are fictional. The lab demonstrates a related idea and uses its own assumptions.</p></div>
 <a class="side-link" href="#plan">${icon("Map")} All eight terms ${icon("ArrowRight", 16)}</a></aside></div></section>`;
}
export function mountCase(host, id, getState, save) {
  const c = cases[id - 1],
    button = host.querySelector("[data-case]");
  const edit = (patch) => {
    const st = getState();
    const next = { body: "", done: false, ...st.investigations[id], ...patch };
    if (!next.body && !next.done) delete st.investigations[id];
    else st.investigations[id] = next;
    save();
  };
  host.querySelector("#case-notes").oninput = (e) => {
    edit({ body: e.target.value });
    host.querySelector(".print-draft").textContent = e.target.value;
  };
  button.onclick = () => {
    const done = !getState().investigations[id]?.done;
    edit({ done });
    button.textContent = done ? "✓ Case complete · Undo" : "Mark case complete";
  };
  host.querySelector("[data-observations]").onclick = () =>
    download(
      "lifestack-term-" + id + ".csv",
      csv([c.columns, ...c.rows]),
      "text/csv;charset=utf-8",
    );
}
