import readings from "./readings.json" with { type: "json" };
import { findModule, labFor, lessonLab, rates } from "./study.js";
import { figure, plateFor } from "./atlas.js";
import { quiz, application } from "./practice.js";
import { films } from "./films.js";
import { scenarios } from "./scenario-data.js";
import { workshops, workshopFor } from "./workshop-data.js";
import { labs } from "./labs.js";
import { icon, num, esc, discussion, filmPlayer } from "./ui.js";

export const savedButton = (item, st) =>
  `<button class="book icon" data-save="${item.id}" aria-label="Bookmark ${esc(item.title)}" aria-pressed="${st.saved.includes(item.id)}" title="Toggle bookmark">${icon("Bookmark", 19)}</button>`;
export const readingLinks = (refs) =>
  `<ul class="sources">${[...new Set(refs)]
    .map((k) => {
      const [title, url] = readings[k];
      return `<li><a href="${esc(url)}">${esc(title)} ${icon("ArrowUpRight", 14)}</a></li>`;
    })
    .join("")}</ul>`;
export const lessonText = (l) => [
  l.title,
  l.body,
  l.term + ". " + l.definition,
  l.heading,
  l.detail,
  "Worked example.",
  l.example,
  "Engineering connection.",
  l.bridge,
  "In the lab.",
  l.investigation.question,
  "Try it yourself.",
  l.exercise,
];

export function lessonPage(l, st) {
  const m = findModule(l.id),
    i = m.lessons.indexOf(l),
    next = m.lessons[i + 1],
    prev = m.lessons[i - 1];
  const done = st.done.includes(l.id),
    plate = plateFor(l.id);
  const f = films.find((f) => f.lesson === l.id);
  const lab = labFor(l),
    workshop = workshopFor(l);
  const count = m.lessons.filter((x) => st.done.includes(x.id)).length;
  const jump = (target, label) =>
    `<button data-jump="${target}">${label}</button>`;
  return `<section class="wrap page lesson-page ${st.large ? "large-type" : ""} ${st.focus ? "focus-mode" : ""}">
 <div class="reader-location">
 <a class="crumb" href="#module/${m.id}">${icon("ChevronLeft", 16)}${m.title}</a>
 <div class="action-row">
 ${prev ? `<a class="icon" aria-label="Previous lesson · ${prev.title}" title="Previous lesson" href="#lesson/${prev.id}">${icon("ChevronLeft", 18)}</a>` : ""}
 <span>${num(i + 1)} / ${num(m.lessons.length)}</span>
 <a class="icon" aria-label="${next ? "Next lesson · " + next.title : "Module project"}" title="${next ? "Next lesson" : "Module project"}" href="#${next ? "lesson/" + next.id : "project/" + m.id}">${icon("ChevronRight", 18)}</a></div></div>
 <div class="columns reading"><article>
 <div class="eyebrow">Module ${num(m.number)} · Lesson ${i + 1} of ${m.lessons.length}</div><h1>${esc(l.title)}</h1>
 <div class="reading-tools">
 <button class="text-btn" id="speak">${icon("Volume2", 17)} Listen</button>
 <select aria-label="Reading speed" id="rate">${rates.map((r) => `<option ${st.rate === r ? "selected" : ""} value="${r}">${r}×</option>`).join("")}</select>
 <span class="hair"></span>
 <button data-setting="large" class="icon type-control" aria-pressed="${st.large}" aria-label="Larger lesson text" title="Larger text">Aa</button>
 <button data-setting="focus" class="icon focus-control" aria-pressed="${st.focus}" aria-label="Focus mode" title="Focus mode">${icon("Maximize2", 17)}</button>
 ${savedButton(l, st)}
 <button data-share class="icon" aria-label="Copy lesson link" title="Copy lesson link">${icon("Link2", 18)}</button>
 </div>
 <nav class="jump-list" aria-label="In this lesson">${jump("example", "Example")}${jump("activity", "Lab")}${jump("knowledge", "Practice")}${jump("notes", "Notes")}${jump("further", "Sources")}</nav>
 <div class="lesson-body">
 <p class="prose opening" data-say="1">${esc(l.body)}</p>
 <div class="definition" data-say="2"><a href="#glossary/${l.id}">${esc(l.term)} ${icon("ArrowUpRight", 16)}</a><p>${esc(l.definition)}</p></div>
 ${plate ? figure(plate) : ""}
 ${l.id === "cells-1" || l.id === "cells-5" || l.id === "energy-4" ? `<a class="cell-entry" href="#cell${l.id === "cells-5" ? "/route" : l.id === "energy-4" ? "/mitochondrion" : ""}">${icon("Box")} ${l.id === "cells-5" ? "Follow a protein in 3D" : "Open the 3D animal cell"} ${icon("ArrowRight", 17)}</a>` : ""}
 <h2 data-say="3">${esc(l.heading)}</h2>
 <p class="prose" data-say="4">${esc(l.detail)}</p>
 <section class="example" id="example" tabindex="-1"><h2 class="worked" data-say="5">Worked example</h2><p data-say="6">${esc(l.example)}</p></section>
 <h2 data-say="7">Engineering connection</h2><p class="prose" data-say="8">${esc(l.bridge)}</p>
 ${f ? `<div class="video-lesson"><div class="eyebrow">${icon("Film", 17)} Field Notes · ${f.length} seconds</div><h2>${f.title}</h2>${filmPlayer(f)}</div>` : ""}
 <a class="lab-action" id="activity" href="#${lessonLab(l)}"><div class="lab-icon">${icon("FlaskConical", 25)}</div><div><div class="eyebrow" data-say="9">Open the lab · ${labs[lab].mode}</div><h3>${labs[lab].title}</h3><p data-say="10">${esc(l.investigation.question)}</p></div>${icon("ArrowRight", 21)}</a>
 ${workshop ? `<a class="side-link lesson-workshop" href="#workshop/${workshop}">${icon("ClipboardList", 19)}<span>Workshop · ${esc(workshops[workshop].title)}</span>${icon("ArrowRight", 17)}</a>` : ""}
 </div>
 <div id="knowledge" tabindex="-1">${quiz(l)}${application(l, st.attempts[l.id]?.solved > 0)}</div>
 <section class="practice"><h2 data-say="11">Try it yourself</h2><p data-say="12">${esc(l.exercise)}</p>
 <label for="notes">Your notes <small>Saved in this browser</small></label>
 <textarea id="notes" maxlength="5000" placeholder="Write a prediction, calculation or question…">${esc(st.notes[l.id] || "")}</textarea>
 <details><summary>Compare with a worked answer</summary><p>${esc(l.solution)}</p></details></section>
 <a class="side-link lesson-scenario" href="#scenario/${l.id}">${icon("Target", 18)}<span>Try a new scenario · ${esc(scenarios[l.id].title)}</span>${icon("ArrowRight", 17)}</a>
 <section id="further" tabindex="-1"><h2>Further reading</h2>${readingLinks(l.refs)}</section>
 <div class="actions finish"><button class="btn ${done ? "secondary" : "primary"}" data-done="${l.id}">${icon("Check")}${done ? "Completed · Undo" : "Mark complete"}</button>
 <a class="btn ${done ? "primary" : "secondary"}" href="#${next ? "lesson/" + next.id : "project/" + m.id}">${next ? "Next lesson" : "Module project"}${icon("ArrowRight", 18)}</a></div>
 </article>
 <aside><div class="panel sticky"><div class="muted-row"><span>Module ${num(m.number)}</span><span id="reader-count">${count} / ${m.lessons.length}</span></div><h3>${m.title}</h3>
 <progress aria-label="Lessons complete" value="${count}" max="${m.lessons.length}"></progress>
 ${m.lessons.map((item, k) => `<a class="chapter" ${l === item ? 'aria-current="step"' : ""} href="#lesson/${item.id}">${st.done.includes(item.id) ? icon("Check", 16) : num(k + 1)}<span>${esc(item.title)}</span></a>`).join("")}
 <a class="side-link" href="#practice/mixed/${m.id}">${icon("Brain", 18)}Practice this module</a>
 <a class="side-link" href="#project/${m.id}">${icon("PencilLine", 18)}Module project</a>
 <a class="chapter" href="${discussion}/categories/q-a">Ask the community ↗</a>
 </div></aside></div></section>`;
}

let speaking;
function sayButtons(active) {
  const btn = document.querySelector("#speak");
  if (!btn) return;
  btn.innerHTML = active
    ? icon("Square", 15) + " Stop"
    : icon("Volume2", 17) + " Listen";
}
export function stopAudio() {
  const was = speaking;
  speaking = null;
  if (was) window.speechSynthesis?.cancel();
  sayButtons(false);
  document.querySelector(".spoken")?.classList.remove("spoken");
}
export function readAloud(l, rate, notify) {
  if (speaking) return stopAudio();
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
    return notify(
      "Speech is unavailable here. Try the recorded films in Labs.",
    );
  const parts = lessonText(l).flatMap((s, i) =>
    s.split(/(?<=[.?!])\s+(?=[A-Z])/).map((sentence) => ({ sentence, i })),
  );
  const voice = window.speechSynthesis
    .getVoices()
    .find((v) => v.localService && v.lang.startsWith("en"));
  document.querySelectorAll("video,audio").forEach((el) => el.pause());
  function next() {
    if (!parts.length) return stopAudio();
    const { sentence, i } = parts.shift();
    const u = new SpeechSynthesisUtterance(sentence);
    u.lang = voice?.lang || "en-US";
    if (voice) u.voice = voice;
    u.rate = rate;
    speaking = u;
    document.querySelector(".spoken")?.classList.remove("spoken");
    document
      .querySelector(i ? '[data-say="' + i + '"]' : ".reading h1")
      ?.classList.add("spoken");
    u.onend = () => {
      if (speaking === u) next();
    };
    u.onerror = () => {
      if (speaking === u) {
        stopAudio();
        notify("Speech is unavailable here. Open Labs for recorded narration.");
      }
    };
    speechSynthesis.speak(u);
  }
  sayButtons(true);
  next();
}
