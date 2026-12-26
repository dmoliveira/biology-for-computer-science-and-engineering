import { scenarioQuestion } from "./scenarios.js";
import { scenarioStats } from "./scenario-data.js";
import { methods } from "./methods.js";
import { icon, num, art, esc } from "./ui.js";
import {
  choices,
  lessons,
  modules,
  findModule,
  findLesson,
  orderedLessons,
  recordAnswer,
  totals,
  tracks,
  numericAnswer,
  matches,
  due,
} from "./study.js";

const optionButtons = (l, apply) =>
  choices(l, apply)
    .map(
      (s, i) =>
        `<button type="button" data-${apply ? "option" : "answer"}="${i}"><span>${"ABC"[i]}</span>${esc(s)}</button>`,
    )
    .join("");

export const quiz = (l) =>
  `<section class="panel quiz" data-quiz="${l.id}"><div class="eyebrow">Knowledge check</div><h2>${esc(l.question)}</h2>${optionButtons(l, false)}<p role="status"></p></section>`;

export function application(l, solved = false, session = false) {
  const t = l.task;
  return `<form class="panel application" data-apply="${l.id}" autocomplete="off">
  <div class="eyebrow">${icon(t.unit ? "Calculator" : "Lightbulb", 16)} Apply the idea ${solved ? '<span class="solved">Previously solved</span>' : ""}</div>
  <h2>${esc(t.prompt)}</h2>
  ${t.unit ? `<div class="calculation"><label><input type="text" name="number" aria-label="Answer in ${esc(t.unit)}" inputmode="${t.value < 0 ? "text" : "decimal"}" placeholder="Answer" maxlength="40"><span>${esc(t.unit)}</span></label><button class="btn primary" type="submit">Check answer</button></div>` : `<div class="quiz options">${optionButtons(l, true)}</div>`}
  <p role="status"></p>
  ${
    t.start
      ? `<details class="math-tip"><summary>Get a hint</summary><p>${esc(t.start)}</p>
  ${session ? `<p><strong>${esc(methods[t.method].title)}</strong> · ${esc(methods[t.method].example)}</p>` : `<a href="#math/${t.method}">${esc(methods[t.method].title)} · Worked example ${icon("ArrowRight", 16)}</a>`}</details>`
      : ""
  }
  <button type="button" class="text-btn solution" data-solution>Show reasoning</button>
  </form>`;
}
function hint(value, t) {
  if (value === null)
    return (
      "Enter a number in " +
      t.unit +
      ". Decimal points and decimal commas both work."
    );
  if (value === -t.value) return "Check the sign. Which direction is positive?";
  if (
    Math.abs(value * 100 - t.value) < 1e-7 &&
    (t.unit === "%" || t.unit === "percent")
  )
    return "You have a fraction. Convert it to a percentage.";
  if (
    value !== 0 &&
    t.value !== 0 &&
    [0.001, 0.01, 0.1, 10, 100, 1000].some(
      (n) => Math.abs(value * n - t.value) < 1e-7,
    )
  )
    return (
      "Check the scale of your units. The answer should be expressed in " +
      t.unit +
      "."
    );
  return "That value doesn’t match. Check the quantities and units in the question, or open the reasoning below.";
}
// A single handler serves lesson pages, independent practice and the review queue.
export function assess(node, st) {
  const form = node.closest("[data-apply],[data-quiz]");
  if (!form || form.dataset.resolved) return;
  const apply = !!form.dataset.apply;
  const lesson = findLesson(form.dataset.apply || form.dataset.quiz);
  const t = lesson.task,
    show = node.hasAttribute("data-solution");
  const msg = form.querySelector("[role=status]");
  const numeric = apply && t.unit;
  const value = numeric ? numericAnswer(form.elements.number.value) : null;
  if (numeric && value === null && !show) {
    msg.textContent = hint(value, t);
    form.elements.number.focus();
    return;
  }
  const right =
    !show &&
    (numeric
      ? matches(value, t.value)
      : apply
        ? choices(lesson, true)[+node.dataset.option] === t.answer
        : choices(lesson)[+node.dataset.answer] === lesson.answer);
  const first = !form.dataset.tried;
  form.dataset.tried = "true";
  if (!numeric && !show) {
    node.classList.add(right ? "right" : "wrong");
    node.disabled = true;
  }
  if (!show || first) recordAnswer(st, lesson.id, right, apply);
  if (right || show) {
    form.dataset.resolved = "true";
    form.querySelectorAll("button,input").forEach((el) => (el.disabled = true));
    if (apply) form.querySelector("[data-solution]").hidden = true;
    msg.className = right ? "feedback good" : "feedback";
    const reference = show
      ? "Answer · " + (numeric ? t.value + " " + t.unit : t.answer) + ". "
      : "Correct. ";
    msg.textContent = reference + (apply ? t.explain : lesson.reason);
    if (!apply) msg.textContent += " Scheduled for spaced review.";
  } else {
    msg.className = "feedback retry";
    msg.textContent = apply
      ? numeric
        ? hint(value, t)
        : "Reconsider the key term. " + lesson.definition
      : "Try again. " + lesson.hint;
    if (numeric) {
      form.elements.number.select();
    }
  }
  return { right, first, apply, resolved: right || show, id: lesson.id };
}

const modes = {
  mixed: ["Mixed practice", "Alternate concept checks and applied problems."],
  quiz: ["Concepts", "Explain the mechanism behind each answer."],
  apply: ["Applications", "Solve numerical and interpretation problems."],
  scenarios: [
    "Scenarios",
    "Make a decision in a new situation and compare the explanations.",
  ],
  cards: ["Flashcards", "Recall a definition before turning over the card."],
};
function scopeList(scope, st) {
  if (scope === "saved")
    return lessons.filter(
      (l) => st.saved.includes(l.id) || st.saved.includes(findModule(l.id).id),
    );
  if (scope === "retry") return lessons.filter((l) => st.attempts[l.id]?.retry);
  if (scope === "done") return lessons.filter((l) => st.done.includes(l.id));
  if (scope === "path") return orderedLessons(st);
  if (scope === "all") return lessons;
  return modules.find((m) => m.id === scope)?.lessons || [];
}
export function practiceHub(st) {
  const q = due(st).length,
    retries = totals(st).retry,
    scenarios = scenarioStats(st);
  return `<section class="wrap page practice-hub"><div class="eyebrow">Retrieval practice</div><h1>Practice</h1>
 <div class="columns"><div class="panel builder"><h2>Build a session</h2><p>Choose a topic and a format. Each session draws up to six lessons without repeating one.</p>
 <label for="practice-scope">Draw questions from</label><select id="practice-scope">
 <option value="path">${tracks[st.track].title}</option>
 ${st.done.length ? `<option value="done">Completed lessons</option>` : ""}
 ${st.saved.length ? `<option value="saved">Bookmarks</option>` : ""}
 ${st.track === "course" ? "" : '<option value="all">Whole course</option>'}
 <optgroup label="Modules">${modules.map((m) => `<option value="${m.id}">${num(m.number)} · ${m.title}</option>`).join("")}</optgroup></select>
 <div class="mode-list">${Object.entries(modes)
   .map(
     ([key, [title, desc]], i) =>
       `<a data-mode="${key}" href="#practice/${key}/path">${icon(["Dices", "Lightbulb", "Calculator", "Target", "BookOpenText"][i], 23)}<div><h3>${title}</h3><p>${desc}</p></div>${icon("ArrowRight", 18)}</a>`,
   )
   .join("")}</div></div>
 <aside><div class="panel"><div class="eyebrow">Due today</div><h2>${q} concept check${q === 1 ? "" : "s"}</h2><p>${q ? "Revisit the questions that are ready for another attempt." : "New questions enter your review queue when you answer a concept check."}</p>
 ${q ? '<a class="btn primary" href="#review">Begin review</a>' : ""}
 ${retries ? `<a class="side-link" href="#practice/apply/retry">Retry ${retries} application${retries === 1 ? "" : "s"} ${icon("ArrowRight", 17)}</a>` : ""}</div>
 <a class="side-link" href="#scenarios">${icon("Target")}Scenarios · ${scenarios.independent} / ${scenarios.total} independent</a>
 ${scenarios.revisit ? `<a class="side-link" href="#scenarios/again">${icon("RotateCcw")}Revisit ${scenarios.revisit} scenario${scenarios.revisit === 1 ? "" : "s"}</a>` : ""}
 <a class="side-link" href="#math">${icon("Calculator")} Math toolkit</a>
 <a class="side-link" href="#code">${icon("CodeXml")} JavaScript exercises</a>
 <a class="side-link" href="#glossary">${icon("BookMarked")} Browse definitions</a>
 <a class="side-link" href="#atlas">${icon("Eye")} Identify structures</a>
 <a class="side-link" href="#progress">${icon("ChartNoAxesColumn")} Track your progress</a>
 </aside></div></section>`;
}
export const sessionPage = (mode, scope, st) =>
  Object.hasOwn(modes, mode) && scopeList(scope, st).length
    ? `<section class="wrap page narrow drill"><a class="crumb" href="#practice">${icon("ChevronLeft", 16)} Practice</a><div id="round"></div></section>`
    : null;

function shuffled(items) {
  const list = items.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

export function mountSession(host, mode, scope, st) {
  let queue = [],
    misses = [],
    pos = 0;
  const focus = () => {
    host.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };
  function begin(items) {
    queue = items;
    misses = [];
    pos = 0;
    draw();
  }
  function draw() {
    const question = queue[pos];
    const h1 = `<h1 tabindex="-1">${modes[mode][0]}</h1>`;
    if (!question) {
      host.innerHTML = `<div class="eyebrow">Session complete</div>${h1}<div class="panel"><h2>${queue.length - misses.length} of ${queue.length} ${mode === "cards" ? "recalled" : "on the first try"}</h2>
     <p>${misses.length ? "Revisit these lessons or repeat just the ones you missed." : "You covered every question in this set. Try a different topic or return to the course."}</p>
     ${misses.map(({ l }) => `<a class="side-link" href="#lesson/${l.id}">${l.title}${icon("ArrowRight", 17)}</a>`).join("")}
     <div class="actions">${misses.length ? '<button class="btn primary" data-again>Retry this set</button>' : ""}<a class="btn secondary" href="#practice">New session</a><a class="text-btn" href="#progress">My progress</a></div></div>`;
      return;
    }
    const { l, kind } = question,
      m = findModule(l.id);
    const card = `<div class="panel flash"><img src="./art/${m.number}.webp" alt=""><div class="eyebrow">Recall the definition</div><h2>${l.term}</h2>
   <button data-flip class="btn primary">Turn over</button>
   <div hidden data-back><p>${l.definition}</p><div class="actions"><button data-grade="0" class="btn secondary">Study again</button><button data-grade="1" class="btn primary">I knew it</button></div></div></div>`;
    host.innerHTML = `<div class="eyebrow">${m.title} · ${pos + 1} of ${queue.length}</div>${h1}<progress max="${queue.length}" value="${pos}" aria-label="Questions completed"></progress>
   ${kind === "cards" ? card : kind === "scenarios" ? scenarioQuestion(l) : kind === "apply" ? application(l, false, true) : quiz(l)}
   <div class="actions"><button class="btn primary" data-advance hidden>${pos + 1 === queue.length ? "See results" : "Next question"} ${icon("ArrowRight", 17)}</button>
   <a class="text-btn" href="#lesson/${l.id}">Read the lesson</a></div>`;
  }
  const advance = () => {
    pos++;
    draw();
    focus();
  };
  host.addEventListener("decision", (e) => {
    if (!e.detail.resolved) return;
    if (!e.detail.first || !e.detail.right) misses.push(queue[pos]);
    const btn = host.querySelector("[data-advance]");
    btn.hidden = false;
    btn.focus({ preventScroll: true });
  });
  host.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-advance")) advance();
    if (b.hasAttribute("data-flip")) {
      b.hidden = true;
      host.querySelector("[data-back]").hidden = false;
      host.querySelector("[data-grade]").focus({ preventScroll: true });
    }
    if (b.dataset.grade) {
      if (b.dataset.grade === "0") misses.push(queue[pos]);
      advance();
    }
    if (b.hasAttribute("data-again")) {
      begin(misses.slice());
      focus();
    }
  };
  begin(
    shuffled(scopeList(scope, st))
      .slice(0, 6)
      .map((l, i) => ({
        l,
        kind: mode === "mixed" ? (i % 2 ? "apply" : "quiz") : mode,
      })),
  );
}
