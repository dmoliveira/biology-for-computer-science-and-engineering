import { modules, findLesson, findModule, projectLabs } from "./study.js";
import {
  portfolioYears,
  portfolioFields,
  portfolioLimit,
  yearOf,
  reflections,
  selectedCount,
} from "./portfolio-data.js";
import { portfolioMarkdown, runSummary } from "./workbook.js";
import { runLink, decodeRun } from "./trials.js";
import { labs } from "./labs.js";
import { art, esc, icon, discussion } from "./ui.js";
import { download } from "./files.js";
import "./portfolio.css";

const title = "My biology portfolio";
const byYear = (y) => modules.filter((m) => yearOf(m) === y);
const selected = (p, y) => byYear(y).find((m) => m.id === p.choices[y]);
const yearNames = [
  "",
  "Boundaries and scale",
  "Energy and signals",
  "Models and evidence",
  "Evidence across scales",
];
const back = (path, text) =>
  `<a class="crumb" href="#${path}">${icon("ChevronLeft", 16)}${text}</a>`;

function trialChoices(m, entry, st) {
  const trials = projectLabs(m).flatMap((lab) =>
    (st.trials[lab] || []).map((t) => ({ lab, ...t })),
  );
  const active = entry.trial ? runLink(entry.trial.lab, entry.trial) : "";
  if (active && !trials.some((t) => runLink(t.lab, t) === active))
    trials.unshift(entry.trial);
  if (!trials.length)
    return `<p class="small">To include a replay, <a class="text-btn" href="#lab/${m.lab}">save a trial in the lab</a> and come back.</p>`;
  return `<label for="trial-${m.id}">Replay link <small>Optional</small></label>
 <select data-attach="${m.id}" id="trial-${m.id}" aria-describedby="attach-${m.id}">
 <option value="">No replay</option>
 ${trials
   .map((t) => {
     const key = runLink(t.lab, t);
     return `<option value="${esc(key)}" ${key === active ? "selected" : ""}>${esc(labs[t.lab].title)} · ${esc(runSummary(t.lab, t))}</option>`;
   })
   .join("")}</select>
 <p class="small" id="attach-${m.id}">Saves a copy of these model settings. Choose No replay to remove it from this project.</p>`;
}
function editor(m, st) {
  if (!m) return "";
  const entry = st.portfolio.entries[m.id] || {};
  const [link, question] = reflections[m.id];
  const field = (
    key,
    example,
  ) => `<label for="${key}-${m.id}">${portfolioFields[key]}</label>
 <textarea data-point="${key}" data-item="${m.id}" id="${key}-${m.id}" maxlength="${portfolioLimit}" placeholder="${example}">${esc(entry[key] || "")}</textarea>`;
  return `<div class="entry-editor">
 <a class="text-btn" href="#project/${m.id}">${icon("FileText", 16)} Open the project and my report ${icon("ArrowRight", 16)}</a>
 ${field("evidence", "Describe a result with units, a comparison or a counterexample.")}
 <div class="reflection"><div class="eyebrow">${icon("Lightbulb", 15)} Another perspective</div>
 <p>${esc(question)}</p><a class="text-btn" href="#lesson/${link}">${esc(findLesson(link).title)} ${icon("ArrowRight", 15)}</a></div>
 ${field("revision", "What did the model miss? What would you measure or change?")}
 ${trialChoices(m, entry, st)}</div>`;
}
function yearCard(y, st) {
  const p = st.portfolio,
    choice = selected(p, y);
  const list = byYear(y);
  return `<section class="panel portfolio-year">
 <div class="year-title"><div><div class="eyebrow">Year ${y} · Terms ${y * 2 - 1} &amp; ${y * 2}</div>
 <h2>${yearNames[y]}</h2></div><div data-art>${art(choice || list[0])}</div></div>
 <label for="year-${y}">Year ${y} project</label>
 <select id="year-${y}" data-year="${y}">
 <option value="">Leave this year out</option>
 ${list.map((m) => `<option value="${m.id}" ${m === choice ? "selected" : ""}>${esc(m.project)}${p.entries[m.id] ? " · reflection saved" : st.drafts[m.id] ? " · report saved" : st.projects.includes(m.id) ? " · complete" : ""}</option>`).join("")}</select>
 <div data-entry>${editor(choice, st)}</div>
 </section>`;
}
function summary(p) {
  const n = selectedCount(p);
  return `<div class="eyebrow">${icon("BookMarked", 16)} Portfolio selection</div><h2>${n} of ${portfolioYears.length} years</h2>
 <ul>${portfolioYears
   .map((y) => {
     const m = selected(p, y);
     return `<li><span>${y}</span>${m ? esc(m.project) : "No project selected"}</li>`;
   })
   .join("")}</ul>
 <p class="small">Only the selected projects, text you write here and replays you attach will appear. Changing a selection keeps your previous draft here.</p>
 ${n ? `<a class="btn primary" href="#portfolio/preview">Review portfolio ${icon("ArrowRight", 16)}</a>` : `<p class="small">Choose a project to preview your work.</p>`}
 <a class="side-link" href="#progress">${icon("Download", 16)} Back up my work ${icon("ChevronRight", 16)}</a>`;
}

function compose(st) {
  return `<section class="wrap page portfolio">
 ${back("projects", "Project workbook")}
 <div class="intro"><div class="eyebrow">Final portfolio · Saved in this browser</div><h1>${title}</h1>
 <p>Choose up to one project per year. Write a short account for a classmate and select a lab replay to illustrate your findings.</p></div>
 <div class="columns"><div>
 ${portfolioYears.map((y) => yearCard(y, st)).join("")}
 <section class="panel portfolio-year">
 <h2>Looking across projects</h2>
 <p id="compare-help">Which assumption in an early project would you question now? Name a later method you would use to test it. This text is included in every portfolio you export until you clear it.</p>
 <label for="comparison">My reflection <small>Optional</small></label>
 <textarea id="comparison" aria-describedby="compare-help" maxlength="${portfolioLimit}">${esc(st.portfolio.reflection)}</textarea></section>
 <div class="actions bottom-preview" ${selectedCount(st.portfolio) ? "" : "hidden"}><a class="btn primary" href="#portfolio/preview">Review portfolio ${icon("ArrowRight", 16)}</a></div>
 </div><aside><div class="panel selection" aria-live="polite">${summary(st.portfolio)}</div></aside></div></section>`;
}

function reviewCard(m, p) {
  const entry = p.entries[m.id] || {},
    t = entry.trial;
  return `<article class="portfolio-paper">
 <div class="year-title"><div><div class="eyebrow">Year ${yearOf(m)} · ${m.title}</div>
 <h2><a href="#project/${m.id}">${esc(m.project)}</a></h2></div>${art(m)}</div>
 ${Object.entries(portfolioFields)
   .map(([key, label]) =>
     entry[key]?.trim()
       ? `<h3>${label}</h3><p class="preserve">${esc(entry[key])}</p>`
       : "",
   )
   .join("")}
 ${t ? `<a class="text-btn" href="${esc(runLink(t.lab, t))}">${icon("RotateCcw", 16)} Replay ${esc(labs[t.lab].title)}</a><p class="small">${esc(runSummary(t.lab, t))}</p>` : ""}
 </article>`;
}
export function portfolioPage(st, mode) {
  if (!mode) return compose(st);
  if (mode !== "preview") return;
  const p = st.portfolio;
  const n = selectedCount(p);
  return `<section class="wrap page portfolio-reading">
 ${back("portfolio", "Edit portfolio")}
 <div class="eyebrow">LifeStack · Project portfolio</div><h1>${title}</h1>
 ${
   !n
     ? `<p>Choose a project to create your preview. A portfolio is stored in its author’s browser.</p><a href="#portfolio" class="btn primary">Choose projects ${icon("ArrowRight", 16)}</a>`
     : `
 <div class="columns"><div class="paper-list">
 ${portfolioYears
   .map((y) => selected(p, y))
   .filter(Boolean)
   .map((m) => reviewCard(m, p))
   .join("")}
 ${p.reflection.trim() ? `<article class="portfolio-paper"><h2>Looking across projects</h2><p class="preserve">${esc(p.reflection)}</p></article>` : ""}
 <details class="markdown-file"><summary>Review exact Markdown</summary>
 <textarea rows="12" aria-label="Portfolio Markdown" readonly>${esc(portfolioMarkdown(p))}</textarea></details>
 </div>
 <aside><div class="panel selection">
 <div class="eyebrow">${icon("Eye", 16)} Preview · ${n} project${n === 1 ? "" : "s"}</div>
 <h2>Share your work</h2><p>Check for personal details. Download a copy for class or paste the Markdown into a discussion. Nothing is posted automatically.</p>
 <button class="btn primary" data-port-file>${icon("Download", 16)} Download Markdown</button>
 <button class="btn secondary" data-port-copy>${icon("ClipboardList", 16)} Copy Markdown</button>
 <button class="side-link" data-port-print>${icon("FileText", 16)} Print portfolio ${icon("ChevronRight", 16)}</button>
 <a class="side-link" href="${discussion}/categories/show-and-tell">${icon("Users", 16)} Show and tell ${icon("ArrowUpRight", 16)}</a>
 <a class="side-link" href="#portfolio">${icon("PencilLine", 16)} Edit portfolio ${icon("ChevronRight", 16)}</a>
 </div></aside></div>`
 }</section>`;
}
export function mountPortfolio(host, getState, save, notify) {
  const $ = (s) => host.querySelector(s);
  if (host.matches(".portfolio-reading")) {
    if (!$("[data-port-file]")) return;
    // Use the exact text the learner reviewed, even if another tab edits a draft.
    const box = $(".markdown-file textarea");
    const content = box.value;
    $("[data-port-file]").onclick = () =>
      download(
        "lifestack-portfolio.md",
        content,
        "text/markdown;charset=utf-8",
      );
    $("[data-port-print]").onclick = () => window.print();
    $("[data-port-copy]").onclick = async () => {
      try {
        await navigator.clipboard.writeText(content);
        notify("Portfolio copied");
      } catch {
        $(".markdown-file").open = true;
        box.focus();
        box.select();
        notify("Choose Copy to copy the portfolio");
      }
    };
    return;
  }
  host.addEventListener("change", (e) => {
    const el = e.target;
    const { year, attach } = el.dataset;
    const st = getState(),
      p = st.portfolio;
    if (year) {
      if (el.value) p.choices[year] = el.value;
      else delete p.choices[year];
      save();
      const card = el.closest(".portfolio-year");
      const m = selected(p, +year);
      card.querySelector("[data-art]").innerHTML = art(m || byYear(+year)[0]);
      card.querySelector("[data-entry]").innerHTML = editor(m, st);
      $(".selection").innerHTML = summary(p);
      $(".bottom-preview").hidden = !selectedCount(p);
    }
    if (attach) {
      const entry = (p.entries[attach] ??= {});
      if (!el.value) delete entry.trial;
      else {
        const [path, query] = el.value.split("?");
        const lab = path.split("/")[1];
        if (!projectLabs(findModule(attach)).includes(lab)) return;
        entry.trial = { lab, ...decodeRun(lab, query) };
      }
      markDraft(attach, p);
      save();
    }
  });
  function markDraft(id, p) {
    const entry = p.entries[id];
    if (!Object.keys(entry).length) delete p.entries[id];
    const m = findModule(id);
    const option = $('[data-year] option[value="' + id + '"]');
    option.textContent =
      m.project +
      (p.entries[id]
        ? " · reflection saved"
        : getState().drafts[id]
          ? " · report saved"
          : getState().projects.includes(id)
            ? " · complete"
            : "");
  }
  host.addEventListener("input", (e) => {
    const { point, item } = e.target.dataset;
    const p = getState().portfolio;
    if (e.target.id === "comparison") p.reflection = e.target.value;
    else if (item && point) {
      const entry = (p.entries[item] ??= {});
      if (e.target.value) entry[point] = e.target.value;
      else delete entry[point];
      markDraft(item, p);
    } else return;
    save();
  });
}
