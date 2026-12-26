import { setFragment } from "./navigation.js";
import { icon, esc, num } from "./ui.js";
import { lessons, numericAnswer, matches } from "./study.js";
import { methods, methodIds, problemsPerMethod } from "./methods.js";
import {
  mathStats,
  mathMarks,
  nextMath,
  markMath,
  marks,
} from "./math-state.js";
import { mathProblem } from "./math-problems.js";
import { mathFigure } from "./math-figures.js";
import { labs } from "./labs.js";
import "./math.css";

const nav = (href, label) =>
  `<a class="side-link" href="#${href}">${esc(label)}${icon("ChevronRight", 16)}</a>`;
function resume(id, st) {
  const n = nextMath(st, id);
  return n >= 0 ? n : 0;
}
function overview(st) {
  const stats = mathStats(st);
  const groups = [...new Set(methodIds.map((id) => methods[id].group))];
  return `<section class="wrap page math-overview">
 <a class="crumb" href="#practice">${icon("ChevronLeft", 16)} Practice</a>
 <div class="math-intro"><div><div class="eyebrow">Quantitative biology</div><h1>Math toolkit</h1><p>Choose a method, study a worked example and try it with new numbers. Each set revisits three types of problem in four rounds.</p></div>
 <div class="math-counter panel"><span class="eyebrow">Problems solved</span><strong>${stats.solved} / ${stats.total}</strong>
 <progress aria-label="Math problems solved" max="${stats.total}" value="${stats.solved}"></progress>
 <span>${stats.first} on the first try · ${stats.revisit} to revisit</span></div></div>
 ${groups
   .map(
     (
       g,
     ) => `<section class="math-group"><h2>${esc(g)}</h2><div class="math-cards">
 ${methodIds
   .filter((id) => methods[id].group === g)
   .map((id) => {
     const m = methods[id],
       s = mathStats(st, id);
     return `<a href="#math/${id}" class="math-card panel"><div class="math-picture">${mathFigure(id)}</div><div><h3>${esc(m.title)}</h3><p>${esc(m.idea)}</p></div>
   <div class="math-count"><span>${s.solved} / ${s.total} solved${s.revisit ? " · " + s.revisit + " to revisit" : ""}</span>${icon("ArrowRight", 18)}</div></a>`;
   })
   .join("")}</div></section>`,
   )
   .join("")}</section>`;
}
export function mathPage(st, id, number) {
  if (!id) return overview(st);
  if (
    !Object.hasOwn(methods, id) ||
    (number !== undefined &&
      (String(+number) !== number || !mathProblem(id, +number - 1)))
  )
    return;
  const m = methods[id],
    position = methodIds.indexOf(id);
  const related = lessons.filter((l) => l.task.method === id);
  const next = methodIds[position + 1];
  return `<section class="wrap page math-guide">
 <a class="crumb" href="#math">${icon("ChevronLeft", 16)} Math toolkit</a>
 <div class="eyebrow">${esc(m.group)} · Method&nbsp;${num(position + 1)}&nbsp;/&nbsp;${methodIds.length}</div>
 <div class="math-title"><h1>${esc(m.title)}</h1><button class="text-btn" data-jump="math-drill">${icon("Calculator", 17)} Try a problem</button></div>
 <div class="math-page">
 <div class="math-lesson">
 <p class="math-explain">${esc(m.explain)}</p>
 <p class="rule">${esc(m.rule)}</p>
 <div class="math-worked panel"><div class="eyebrow">Worked example</div>${mathFigure(id)}<p>${esc(m.example)}</p></div>
 <div class="math-pitfall"><h2>Watch for this</h2><p>${esc(m.trap)}</p></div>
 </div>
 <div class="math-exercises"><section class="panel" id="math-drill" tabindex="-1"><div id="math-problem"></div>
 <div id="math-numbers"></div></section>
 <a class="cell-entry" href="#lab/${m.lab}">${icon("FlaskConical", 18)}${esc(labs[m.lab].title)} lab ${icon("ArrowRight", 18)}</a>
 <details><summary>Use this method in ${related.length} lessons</summary>${related.map((l) => nav("lesson/" + l.id, l.title)).join("")}</details>
 ${next ? nav("math/" + next, "Next method · " + methods[next].title) : nav("math", "Return to all methods")}</div></div>
 </section>`;
}
export function mountMath(host, id, number, read, save, copy) {
  let idx = number === undefined ? resume(id, read()) : Number(number) - 1;
  const area = host.querySelector("#math-problem");
  const numbers = host.querySelector("#math-numbers");
  const editLink = () => "#math/" + id + "/" + (idx + 1);
  // Coalesce rapid taps into one history write. Copy always uses the visible
  // index, even before a pending address-bar update has been committed.
  let lastWrite = -Infinity,
    pendingWrite;
  function updateAddress() {
    clearTimeout(pendingWrite);
    const prior = location.hash;
    const write = () => {
      if (!host.isConnected || location.hash !== prior || prior === editLink())
        return;
      setFragment(host, editLink());
      lastWrite = performance.now();
    };
    const remaining = 180 - (performance.now() - lastWrite);
    if (remaining <= 0) write();
    else pendingWrite = setTimeout(write, remaining);
  }
  function updateProgress() {
    const st = read(),
      stats = mathStats(st, id);
    numbers.innerHTML = `<div class="math-count"><span>${stats.solved} / ${stats.total} solved</span><span>${stats.revisit} to revisit</span></div>
   <div class="math-picker" role="group" aria-label="Select problem">
   ${mathMarks(st, id)
     .map(
       (code, i) =>
         `<button class="mark-${code}" data-math-index="${i}" title="${marks[code]}" aria-label="Problem ${i + 1}, ${marks[code]}" ${idx === i ? 'aria-current="step"' : ""}>${num(i + 1)}${code >= 2 ? icon("Check", 11) : code === 1 ? "<b>·</b>" : ""}</button>`,
     )
     .join("")}
   </div>
   <p class="small">${stats.solved === stats.total ? "All problems solved. Try the related lab or review a problem." : "A check marks a solution. A dot marks a problem to revisit."}</p>`;
  }
  function draw(move) {
    const q = mathProblem(id, idx);
    area.innerHTML = `<div class="math-count"><span class="eyebrow">Problem ${num(idx + 1)} / ${problemsPerMethod}</span><button type="button" class="icon" data-math-link title="Copy problem link" aria-label="Copy problem link">${icon("Link2", 18)}</button></div>
  <form autocomplete="off"><h2 tabindex="-1">${esc(q.prompt)}</h2>
  <div class="calculation"><label><input type="text" maxlength="40" name="result" aria-label="Answer in ${esc(q.unit)}" placeholder="Answer" inputmode="${q.value < 0 ? "text" : "decimal"}"><span>${esc(q.unit)}</span></label>
  <button class="btn primary" type="submit">Check answer</button></div>
  <p role="status"></p>
  <details><summary>Get a hint</summary><p>${esc(q.lead)}</p></details>
  <button type="button" data-math-answer class="text-btn">Show steps</button>
  <div class="actions" hidden></div></form>`;
    const form = area.querySelector("form"),
      box = form.elements.result,
      msg = form.querySelector("[role=status]"),
      actions = form.querySelector(".actions");
    updateProgress();
    function grade(show) {
      if (box.disabled) return;
      const value = numericAnswer(box.value);
      if (!show && value === null) {
        msg.className = "feedback";
        msg.textContent =
          "Enter a number. You can use a decimal point or comma.";
        box.focus();
        return;
      }
      const correct = !show && matches(value, q.value);
      const st = read();
      markMath(st, id, idx, correct);
      save();
      updateProgress();
      if (!correct && !show) {
        msg.className = "feedback retry";
        msg.textContent =
          value === -q.value
            ? "The magnitude fits. Check the sign of the change."
            : "Try again. " + q.lead;
        box.focus();
        box.select();
        return;
      }
      box.disabled = true;
      form.querySelector('[type="submit"]').hidden = true;
      form.querySelector("[data-math-answer]").hidden = true;
      form.querySelector("details").hidden = true;
      msg.className = correct ? "feedback good" : "feedback";
      msg.textContent = (correct ? "Correct. " : "Worked answer. ") + q.steps;
      const next = nextMath(st, id, idx);
      actions.hidden = false;
      actions.innerHTML =
        (!correct
          ? ' <button type="button" class="btn secondary" data-math-index="' +
            idx +
            '">Try again</button>'
          : "") +
        (next < 0
          ? ' <a class="btn primary" href="#math">All methods</a>'
          : `<button type="button" class="btn primary" data-math-index="${next}">Next problem ${icon("ArrowRight", 16)}</button>`);
      actions.firstElementChild.focus({ preventScroll: true });
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      grade(false);
    };
    form.querySelector("[data-math-answer]").onclick = () => grade(true);
    if (move) {
      updateAddress();
      area.querySelector("h2").focus({ preventScroll: true });
      if (
        host.getBoundingClientRect().top < 0 ||
        area.querySelector("input").getBoundingClientRect().bottom > innerHeight
      )
        host.scrollIntoView({ block: "start" });
    }
  }
  host.onclick = (e) => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.hasAttribute("data-math-index")) {
      idx = Number(button.dataset.mathIndex);
      draw(true);
    }
    if (button.hasAttribute("data-math-link"))
      copy(
        new URL(editLink(), new URL("./", location.href)).href,
        "Problem link copied",
      );
  };
  draw(false);
}
