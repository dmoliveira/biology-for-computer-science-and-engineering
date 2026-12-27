import { labs } from "./labs.js";
import { findLesson } from "./study.js";
import {
  workshops,
  workshopIds,
  workshopFields,
  workshopPair,
  workshopLink,
  studentBook,
  teachingBook,
  responseFields,
} from "./workshop-data.js";
import { art, icon, esc, num } from "./ui.js";
import { download } from "./files.js";
import { replay } from "./trials.js";
import { workshopReport, courseURL } from "./workbook.js";
import "./workshops.css";

export const finishedWorkshops = (st) =>
  Object.values(st.workshops).filter((entry) => entry.done).length;

function books(number = 0) {
  const suffix = number ? "#page=" + (number + 1) : "";
  return `<div class="print-links"><a href="${studentBook}${suffix}" target="_blank" rel="noopener">${icon("FileText", 18)} Student sheets <small>PDF</small></a>
 <a href="${teachingBook}${suffix}" target="_blank" rel="noopener">${icon("GraduationCap", 19)} Teaching notes <small>PDF</small></a></div>`;
}
export function workshopIndex(st) {
  return `<section class="wrap page workshops">
 <a class="crumb" href="#labs">${icon("ChevronLeft", 16)} Labs &amp; films</a>
 <div class="eyebrow">Guided practice · 25 minutes each</div><h1>Lab workshops</h1>
 <div class="workshop-head"><p>Compare two runs of the same model. Work alone or take turns with a partner. Record what you expect, explain the evidence and put your conclusion to another test.</p>${books()}</div>
 <div class="workshop-progress"><span>${finishedWorkshops(st)} of ${workshopIds.length} complete</span><progress aria-label="Completed workshops" max="${workshopIds.length}" value="${finishedWorkshops(st)}"></progress></div>
 <div class="workshop-cards">${workshopIds
   .map((id, i) => {
     const l = labs[id],
       w = workshops[id],
       entry = st.workshops[id];
     return `<a class="panel workshop-tile" href="#workshop/${id}">${art(l)}<div><div class="eyebrow">${num(i + 1)} · ${esc(l.title)}</div><h2>${esc(w.title)}</h2>${entry ? `<small>${entry.done ? "Completed" : "In progress"}</small>` : ""}</div>${icon(entry?.done ? "CircleCheck" : "ArrowRight", 18)}</a>`;
   })
   .join("")}</div></section>`;
}
const finishLabel = (done) =>
  icon("Check", 17) + (done ? "Completed · Undo" : "Mark complete");
export function workshopPage(st, id) {
  if (!Object.hasOwn(workshops, id)) return;
  const n = workshopIds.indexOf(id) + 1,
    w = workshops[id],
    lab = labs[id],
    entry = st.workshops[id] || {},
    next = workshopIds[n];
  const field = (name, label, placeholder, rows = 3) =>
    `<div class="response-line"><label for="response-${name}">${esc(label)}</label><textarea id="response-${name}" rows="${rows}" maxlength="2400" data-response="${name}" placeholder="${esc(placeholder)}">${esc(entry[name] || "")}</textarea><div class="print-draft">${esc(entry[name] || "")}</div></div>`;
  const links = workshopPair(id)
    .map(
      (trial, i) =>
        `<a class="btn ${i ? "secondary" : "primary"}" data-preset="${i}" href="${workshopLink(id, trial)}">Open trial ${"AB"[i]} ${icon("ArrowRight", 16)}</a>`,
    )
    .join("");
  return `<section class="wrap page investigation">
 <a class="crumb" href="#workshops">${icon("ChevronLeft", 16)} Lab workshops</a>
 <div class="eyebrow">Workshop ${num(n)} · ${esc(lab.title)}</div>
 <h1>${esc(w.title)}</h1>
 <div class="sheet-structure">
 <div class="sheet-left">
 <section class="sheet-question"><h2>Make a prediction</h2><p>${esc(w.question)}</p></section>
 <div class="preset-table"><table><caption>Trial settings · Changes in bold</caption><thead><tr><th scope="col">Setting</th><th scope="col">Trial A</th><th scope="col">Trial B</th></tr></thead>
 <tbody>${workshopFields(id)
   .map(
     ([k, a, b]) =>
       `<tr class="${a !== b ? "different" : ""}"><th scope="row">${esc(k)}</th><td>${esc(String(a))}</td><td>${esc(String(b))}</td></tr>`,
   )
   .join("")}</tbody></table></div>
 ${field("prediction", "My prediction", "I expect… because…")}
 <p class="small">Your responses are saved in this browser. The public link opens a blank copy for other students.</p>
 <section class="sheet-evidence" tabindex="-1" id="observations">
 <h2>Compare the trials</h2><p>${esc(w.observe)}</p>
 <div class="actions">${links}</div><p class="small">Each trial opens with the settings above. Use the lab’s data table, then choose <b>Back to workshop</b> to record what you found.</p>
 <div class="sheet-results">${field("trialA", "Trial A", "Result and units", 4)}${field("trialB", "Trial B", "Result and units", 4)}</div></section>
 <h2>Explain with evidence</h2><p>${esc(w.reason)}</p>
 ${field("interpretation", "My interpretation", "Cite a result and describe a limitation.", 4)}
 <h2>Test one more idea</h2><p>${esc(w.extend)}</p>
 ${field("extension", "Further test", "What changed? What stayed the same?")}
 <details class="workshop-key"><summary>Compare with the teaching notes</summary><div class="model-check"></div><h3>Reading the evidence</h3><p>${esc(w.answer)}</p><h3>A limit worth discussing</h3><p>${esc(w.pitfall)}</p><h3>Further test</h3><p>${esc(w.check)}</p></details>
 <div class="actions"><button class="btn ${entry.done ? "secondary" : "primary"}" data-close-workshop>${finishLabel(entry.done)}</button>
 <a class="btn secondary" href="${next ? "#workshop/" + next : "#workshops"}">${next ? "Next workshop" : "All workshops"} ${icon("ArrowRight", 16)}</a></div>
 </div>
 <aside class="sheet-side"><div class="panel">
 <div class="eyebrow">Workshop tools</div>
 <a href="#lesson/${w.lesson}" class="side-link">${icon("BookOpen", 18)} ${esc(findLesson(w.lesson).title)}</a>
 <button class="side-link" data-jump="observations">${icon("FlaskConical", 18)} Compare trials</button>
 <button class="side-link" data-copy-workshop>${icon("Link2", 18)} Copy public link</button>
 <button class="side-link" data-export-workshop>${icon("Download", 18)} Download my responses</button>
 <p class="small">The report includes only this workshop. Review your text before sharing.</p></div>
 <h3>Printable editions</h3>${books(n)}
 ${id === "iris" ? '<p class="small">Fisher (1936). <a href="https://doi.org/10.24432/C56C76">Iris · UCI Machine Learning Repository</a>. <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Header added.</p>' : id === "penguins" ? '<p class="small">Palmer Station LTER and Kristen Gorman. Teaching data by Horst, Hill and Gorman. <a href="https://allisonhorst.github.io/palmerpenguins/reference/penguins.html">Dataset and citation</a>.</p>' : ""}
 </aside></div></section>`;
}
export function syncWorkshop(host, id, st) {
  const entry = st.workshops[id] ?? {};
  for (const input of host.querySelectorAll("[data-response]")) {
    if (input === document.activeElement) continue;
    input.value = entry[input.dataset.response] || "";
    input.nextElementSibling.textContent = input.value;
  }
  const b = host.querySelector("[data-close-workshop]");
  b.innerHTML = finishLabel(entry.done);
  b.className = "btn " + (entry.done ? "secondary" : "primary");
}
export function mountWorkshop(host, id, read, save, copy) {
  const $ = (s) => host.querySelector(s);
  function record() {
    return (read().workshops[id] ??= { done: false });
  }
  host.oninput = (e) => {
    const field = e.target.dataset.response;
    if (!responseFields.includes(field)) return;
    const entry = record();
    entry[field] = e.target.value;
    e.target.nextElementSibling.textContent = entry[field];
    if (!entry.done && responseFields.every((k) => !entry[k]))
      delete read().workshops[id];
    save();
  };
  $("[data-close-workshop]").onclick = (e) => {
    const b = e.currentTarget,
      entry = record();
    entry.done = !entry.done;
    b.innerHTML = finishLabel(entry.done);
    b.className = "btn " + (entry.done ? "secondary" : "primary");
    if (!entry.done && responseFields.every((k) => !entry[k]))
      delete read().workshops[id];
    save();
  };
  $("[data-copy-workshop]").onclick = () =>
    copy(courseURL + "#workshop/" + id, "Workshop link copied");
  $("[data-export-workshop]").onclick = () =>
    download(
      "lifestack-" + id + "-workshop.md",
      workshopReport(id, read()),
      "text/markdown;charset=utf-8",
    );
  const key = $(".workshop-key");
  key.ontoggle = async () => {
    const target = $(".model-check");
    if (!key.open || target.hasChildNodes()) return;
    target.textContent = "Loading the comparison…";
    try {
      const data = await labs[id].load?.();
      if (!target.isConnected) return;
      target.innerHTML = workshopPair(id)
        .map((trial, i) => {
          const [graphic, summary] = replay(id, trial, data);
          return `<figure><figcaption>Trial ${"AB"[i]}</figcaption><svg viewBox="0 0 560 270" aria-hidden="true">${graphic}</svg><p>${esc(summary)}</p></figure>`;
        })
        .join("");
    } catch {
      target.textContent =
        "Open each trial to inspect its data when the field table is available.";
    }
  };
}
