import { portfolioPage, mountPortfolio } from "./portfolio.js";
import {
  projectIndex,
  projectPage,
  mountProject,
  exportJournal,
  nextModule,
} from "./projects.js";
import {
  workshopIndex,
  workshopPage,
  mountWorkshop,
  syncWorkshop,
} from "./workshops.js";
import {
  scenarioIndex,
  scenarioPage,
  scenarioQuestion,
  assessScenario,
} from "./scenarios.js";
import { mathPage, mountMath } from "./math.js";
import { cellPage, mountCell, disposeCell } from "./cell.js";
import { offlinePanel } from "./offline.js";
import { download } from "./files.js";
import { codePage, codeIndex, mountCode, stopRunner } from "./coding.js";
import { progress, bookmarks } from "./dashboard.js";
import { labIndex, community, mountCommunity } from "./hubs.js";
import { plan, mountPlan, casePage, mountCase } from "./paths.js";
import { cases } from "./cases.js";
import { mountGlossary, glossary, searchDialog } from "./library.js";
import {
  lessonPage,
  readAloud,
  stopAudio,
  savedButton,
  readingLinks,
} from "./reader.js";
import {
  quiz,
  assess,
  practiceHub,
  sessionPage,
  mountSession,
} from "./practice.js";
import { figure, figureEvent, plates, atlasPage, mountAtlas } from "./atlas.js";
import "./style.css";
import "./atlas.css";
import {
  modules,
  lessons,
  findLesson,
  findModule,
  key,
  fresh,
  restore,
  toggle,
  due,
  resume,
  labFor,
} from "./study.js";
import { labs } from "./labs.js";
import { visitKey } from "./navigation.js";
import { mountLab } from "./lab-view.js";
import "./lab.css";
import "./reader.css";
import "./scenarios.css";
import "./library.css";
import "./paths.css";
import { films } from "./films.js";
import { icon, esc, repo, donate, num, art, filmPlayer } from "./ui.js";
const $ = (sel) => document.querySelector(sel);
const main = $("main"),
  dialog = $("dialog");
let st = fresh(),
  filter = "All levels",
  toastTimer;
const warn = () =>
  ($("#notice").textContent =
    "Browser storage is unavailable. Export a backup from My progress before leaving.");
try {
  const stored = localStorage.getItem(key);
  if (stored) st = restore(JSON.parse(stored));
} catch {
  warn();
}
// A lab or reading may be open in another tab. Use the latest persisted study
// state before the next edit. Keep a learner's active typing uninterrupted.
window.addEventListener("storage", (event) => {
  if (event.key !== key) return;
  try {
    st = event.newValue ? restore(JSON.parse(event.newValue)) : fresh();
    for (const button of document.querySelectorAll("[data-save]"))
      button.setAttribute(
        "aria-pressed",
        String(st.saved.includes(button.dataset.save)),
      );
    if ($(".investigation")) syncWorkshop($(".investigation"), route()[1], st);
    const notes = $("#notes");
    if (notes && document.activeElement !== notes)
      notes.value = st.notes[route()[1]] || "";
    if (
      !dialog.open &&
      !document.activeElement.matches("textarea,input,select") &&
      ["progress", "saved", "workshops", "scenarios"].includes(route()[0])
    )
      render(false);
  } catch {
    warn();
  }
});
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(st));
  } catch {
    warn();
  }
}
function toast(text) {
  $("#toast").textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 2700);
}
const route = () => location.hash.slice(1).split("?")[0].split("/");
const link = (url, title, kind = "secondary", symbol = "ArrowRight") =>
  `<a class="btn ${kind}" href="${url}">${title}${symbol ? icon(symbol, 18) : ""}</a>`;
const intro = (k, t, p) =>
  `<div class="intro"><div class="eyebrow">${k}</div><h1>${t}</h1><p>${p}</p></div>`;
const count = (m) => m.lessons.filter((l) => st.done.includes(l.id)).length;
const bar = (n, max) =>
  `<progress aria-label="Completed" value="${n}" max="${max}"></progress>`;
const brand =
  '<a href="#learn" class="brand"><img src="./icon.svg" alt="">LifeStack</a>';
const resumeLink = () =>
  resume(st)
    ? link(
        "#lesson/" + resume(st),
        st.last ? "Continue learning" : "Start learning",
        "primary",
      )
    : link("#progress", "View progress", "primary");
const book = (id) => savedButton(findLesson(id) || findModule(id), st);
const crumb = (url, title) =>
  `<a class="crumb" href="#${url}">${icon("ChevronLeft", 16)} ${title}</a>`;
function header(page) {
  const active =
    {
      lesson: "learn",
      module: "learn",
      plan: "learn",
      case: "learn",
      glossary: "learn",
      project: "learn",
      projects: "learn",
      portfolio: "learn",
      lab: "labs",
      workshops: "labs",
      workshop: "labs",
      film: "labs",
      atlas: "learn",
      cell: "learn",
      review: "progress",
      practice: "practice",
      code: "practice",
      math: "practice",
      scenario: "practice",
      scenarios: "practice",
    }[page] || page;
  $("header").innerHTML =
    `<div class="wrap top">${brand}<nav aria-label="Main">${[
      ["learn", "BookOpen", "Learn"],
      ["labs", "FlaskConical", "Labs"],
      ["practice", "Brain", "Practice"],
      ["progress", "ChartNoAxesColumn", "Progress"],
      ["community", "Users", "Community"],
    ]
      .map(
        ([id, i, s]) =>
          `<a href="#${id}" ${active === id ? 'aria-current="page"' : ""}>${icon(i)}${s}</a>`,
      )
      .join(
        "",
      )}</nav><div class="tools"><button class="search" data-search aria-label="Search course">${icon("Search", 18)} <span>Search</span><kbd>/</kbd></button><a class="icon saved" href="#saved" aria-label="Bookmarks" title="Bookmarks" ${page === "saved" ? 'aria-current="page"' : ""}>${icon("Bookmark", 22)}</a></div></div>`;
}
$("footer").innerHTML =
  `<div class="wrap">${brand}<a href="#plan">Study plan</a><a href="#code">Code</a><a href="#atlas">Visual atlas</a><a href="#glossary">Glossary</a><a href="#projects">Projects</a><a href="${repo}">GitHub ${icon("ArrowUpRight", 15)}</a><a href="${donate}">${icon("Heart", 16)} Support LifeStack</a></div>`;
const card = (m) =>
  `<article class="card shade${m.number % 6}"><div class="cover">${art(m)}<span class="serial">Module ${num(m.number)}</span></div>${book(m.id)}<div class="desc"><div class="meta"><span class="level l${m.level}">${m.level}</span><span>${m.lessons.length} lessons</span></div><h3><a href="#module/${m.id}">${m.title}</a>${icon("ArrowUpRight", 20)}</h3><p>${m.blurb}</p>${count(m) ? bar(count(m), m.lessons.length) : ""}</div></article>`;
function catalog() {
  return `<div class="catalog-head"><h2>Course modules</h2><div class="choices">${["All levels", "Foundations", "Core", "Advanced"].map((f) => `<button data-filter="${f}" aria-pressed="${filter === f}">${f}</button>`).join("")}</div><div class="views">${["LayoutGrid", "List"].map((v, i) => `<button class="icon" aria-label="${i ? "List" : "Grid"} view" data-list="${i}" aria-pressed="${+st.list === i}">${icon(v, 18)}</button>`).join("")}</div></div>
<div class="cards ${st.list ? "rows" : ""}">${modules
    .filter((m) => filter === "All levels" || m.level === filter)
    .map(card)
    .join("")}</div>`;
}
function home() {
  return `<div class="hero"><div class="wrap hero-inner"><div class="copy"><div class="eyebrow"><span></span>Interactive biology course</div><h1>Biology for<br><em>engineers</em><b>.</b></h1><p>Explore how life works through interactive models and hands-on exercises for computer science and engineering students.</p><div class="actions">${resumeLink()}<a class="btn secondary" href="#labs">${icon("FlaskConical")} Explore labs</a></div><div class="facts"><span>${icon("Layers", 17)} ${modules.length} modules</span><span>${icon("BookOpen", 17)} ${lessons.length} lessons</span><a href="#labs">${icon("FlaskConical", 17)} ${Object.keys(labs).length} labs</a></div></div>${figure(plates[0], true)}</div></div>
<nav class="wrap library-nav" aria-label="Study tools">
 ${[
   ["plan", "Map", "Study paths"],
   ["atlas", "Eye", "Visual atlas"],
   ["glossary", "BookOpenText", "Glossary"],
   ["projects", "ClipboardList", "Projects"],
 ]
   .map(
     ([key, symbol, title]) =>
       `<a href="#${key}">${icon(symbol, 18)} ${title} ${icon("ChevronRight", 15)}</a>`,
   )
   .join("")}
 </nav>
<section class="wrap" id="catalog">${catalog()}</section>
<section class="wrap strip"><div><h2>Study over eight terms</h2><p>Follow a weekly reading and project plan, or choose a module above.</p></div>${link("#plan", "View study plan")}</section>`;
}
const reading = (m) =>
  "<details><summary>Further reading</summary>" +
  readingLinks(m.lessons.flatMap((l) => l.refs)) +
  "</details>";
const lessonRow = (l, i) =>
  `<div class="lessonrow"><a href="#lesson/${l.id}"><span>${st.done.includes(l.id) ? icon("CircleCheck") : num(i + 1)}</span>${l.title}${icon("ChevronRight", 18)}</a>${book(l.id)}</div>`;
const sideLink = (url, i, title) =>
  `<a class="side-link" href="#${url}">${icon(i)}${title}${icon("ArrowRight", 16)}</a>`;
function moduleView(m) {
  const next = m.lessons.find((l) => !st.done.includes(l.id)),
    following = nextModule(m, st);
  return `<section class="wrap page">${crumb("learn", "All modules")}
<div class="modulehead"><div>${intro("Module " + num(m.number) + " · " + m.level + " · Term " + m.term, m.title, m.blurb)}<div class="actions">${link("#lesson/" + (next || m.lessons[0]).id, next ? (count(m) ? "Continue module" : "Start module") : "Revisit module", "primary")}${book(m.id)}</div></div>${art(m)}</div>
<div class="columns"><div><h2>Lessons <small>${count(m)} / ${m.lessons.length}</small></h2>${bar(count(m), m.lessons.length)}${m.lessons.map(lessonRow).join("")}<div class="panel project"><div class="eyebrow">Module project</div><h2>${m.project}</h2><p>${m.brief}</p>${sideLink("project/" + m.id, "ClipboardList", "Guided project &amp; report")}<button class="btn secondary" data-project="${m.id}">${st.projects.includes(m.id) ? "✓ Project complete · Undo" : "Mark project complete"}</button></div><div class="actions">${following ? link("#module/" + following.id, "Next module · " + following.title, "primary") : link("#plan", "Study paths", "primary")}</div></div>
<aside><div class="panel"><h3>Explore further</h3>${sideLink("practice/mixed/" + m.id, "Brain", "Practice this module")}${sideLink("code/" + m.id, "CodeXml", "JavaScript exercise")}${sideLink("lab/" + m.lab, "FlaskConical", labs[m.lab].title)}${films
    .filter((f) => findModule(f.lesson) === m)
    .map((f) => sideLink("film/" + f.name, "Film", f.title))
    .join(
      "",
    )}${reading(m)}</div>${sideLink("community/" + m.id, "Users", "Share your project")}</aside></div></section>`;
}
function labView(id, back, task) {
  const l = labs[id],
    project = modules.find((m) => back === "project-" + m.id),
    caseId = cases.findIndex((_, i) => back === "case-" + (i + 1)) + 1,
    lesson = findLesson(back);
  const description = task ? esc(task.question) : l.intro;
  const hint = task
    ? `<details class="lab-solution"><summary>Check your reasoning</summary><p>${esc(task.answer)}</p></details>`
    : "";
  const origin =
    back === "workshop"
      ? crumb("workshop/" + id, "Back to workshop")
      : caseId
        ? crumb("case/" + caseId, "Back to case study")
        : project
          ? crumb("project/" + project.id, "Back to project")
          : lesson
            ? crumb("lesson/" + back, "Back to lesson")
            : crumb("labs", "All labs");
  const source =
    id === "iris"
      ? `<div class="lab-links">
        <a download href="./data/iris.csv">Download measurements (CSV)</a>
        <a href="${repo}/blob/main/public/data/iris.md">Data notes and license ↗</a>
        <a href="#lesson/inference-3">Read the flower study</a></div>
        <p class="small">R. A. Fisher (1936). Iris. UCI Machine Learning Repository. Measurements by Edgar Anderson. <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Header added and blank line removed.</p>`
      : id === "penguins"
        ? `<div class="lab-links">
          <a download href="./data/penguins.csv">Download original CSV</a>
          <a href="${repo}/tree/main/public/data">Sources and CC0 license ↗</a>
          <a href="#lesson/data-6">Read the field study</a></div>
          <p class="small">Kristen Gorman and Palmer Station LTER · 2007–2009 · Teaching data by Horst, Hill and Gorman</p>`
        : id === "prediction"
          ? '<p><a download href="./counts.csv">Download the synthetic counts (CSV)</a></p>'
          : "";
  return `<section class="wrap page">${origin}
    ${intro(l.mode + " interactive lab", l.title, description)}
    <div id="model"></div>${hint}${source}
    <details><summary>How the model works</summary>${task ? `<p>${l.intro}</p>` : ""}<p>${l.answer}</p></details>
    ${back === "workshop" ? origin : sideLink("workshop/" + id, "ClipboardList", "Try the guided workshop")}
    <h2>Related modules</h2>${modules
      .filter((m) => m.lessons.some((lesson) => labFor(lesson) === id))
      .map((m) => sideLink("module/" + m.id, "BookOpen", m.title))
      .join("")}</section>`;
}
function filmView(f) {
  return `<section class="wrap page narrow">${crumb("labs", "Labs & films")}${intro("Short film · " + f.length + " seconds", f.title, f.summary)}${filmPlayer(f)}${sideLink("lesson/" + f.lesson, "BookOpen", findLesson(f.lesson).title)}</section>`;
}
function render(scroll = true) {
  stopAudio();
  stopRunner();
  disposeCell();
  dialog.close();
  const [page = "learn", id, back] = route(),
    m = modules.find((m) => m.id === id),
    l = findLesson(id),
    f = films.find((f) => f.name === id);
  let html, activity;
  switch (page) {
    case "":
    case "learn":
      html = home();
      break;
    case "portfolio":
      html = portfolioPage(st, id);
      break;
    case "projects":
      html = projectIndex(st);
      break;
    case "project":
      if (m) html = projectPage(m, st);
      break;
    case "plan":
      html = plan(st);
      break;
    case "case":
      if (cases.some((_, i) => String(i + 1) === id)) html = casePage(+id, st);
      break;
    case "cell":
      html = cellPage(id);
      break;
    case "atlas": {
      const plate = id ? plates.find((p) => p.id === id) : plates[0];
      if (plate) html = atlasPage(plate);
      break;
    }
    case "glossary":
      if (!id || l) html = glossary(l);
      break;
    case "workshops":
      html = workshopIndex(st);
      break;
    case "workshop":
      html = workshopPage(st, id);
      break;
    case "labs":
      html = labIndex(st, id);
      break;
    case "lab":
      if (Object.hasOwn(labs, id)) {
        const lesson = findLesson(back);
        if (lesson && labFor(lesson) === id) activity = lesson.investigation;
        html = labView(id, back, activity);
      }
      break;
    case "film":
      if (f) html = filmView(f);
      break;
    case "module":
      if (m) html = moduleView(m);
      break;
    case "lesson":
      if (l) {
        if (st.last !== l.id) {
          st.last = l.id;
          save();
        }
        html = lessonPage(l, st);
      }
      break;
    case "math":
      html = mathPage(st, id, back);
      break;
    case "code":
      if (!id || m) html = m ? codePage(m, st) : codeIndex(st);
      break;
    case "scenarios":
      html = scenarioIndex(st, id);
      break;
    case "scenario":
      html = scenarioPage(st, id);
      break;
    case "practice":
      html = id ? sessionPage(id, back, st) : practiceHub(st);

      break;
    case "progress":
      html = progress(st);
      break;
    case "community":
      html = community(m);
      break;
    case "saved":
      html = bookmarks(st, card);
      break;
    case "review": {
      const q = due(st);
      html = `<section class="wrap page narrow">${crumb("progress", "My progress")}${intro("Spaced practice", "Review", q.length ? q.length + " questions due" : "You’re caught up.")}${q.length ? (st.reviews[q[0].id].scenario ? scenarioQuestion(q[0], true) : quiz(q[0])) + sideLink("lesson/" + q[0].id, "BookOpen", "Revisit lesson") : link("#progress", "My progress")}</section>`;
      break;
    }
  }
  header(page || "learn");
  main.innerHTML =
    html ||
    '<section class="wrap page"><h1>Page not found</h1>' +
      link("#learn", "Go to course") +
      "</section>";
  if ($(".investigation"))
    mountWorkshop($(".investigation"), id, () => st, save, copyLink);
  if ($("#math-drill"))
    mountMath($("#math-drill"), id, back, () => st, save, copyLink);
  if ($(".anatomy")) mountCell($(".anatomy"), id);
  if ($("#offline")) offlinePanel($("#offline"));
  if ($(".outline-maker")) mountCommunity($(".outline-maker"), toast);
  if ($(".planner")) mountPlan($(".planner"), () => st, save);
  if ($(".case-page")) mountCase($(".case-page"), +id, () => st, save);
  if ($("#source")) mountCode(main, m, () => st, save);
  if ($(".portfolio, .portfolio-reading"))
    mountPortfolio($(".portfolio, .portfolio-reading"), () => st, save, toast);
  if ($("#draft")) mountProject(main, m, () => st, save);
  if ($("#glossary-input")) mountGlossary(main);
  if ($("#round")) mountSession($("#round"), id, back, st);
  if ($("#practice-scope")) {
    const select = $("#practice-scope");
    select.onchange = () =>
      main
        .querySelectorAll("[data-mode]")
        .forEach(
          (a) => (a.href = "#practice/" + a.dataset.mode + "/" + select.value),
        );
  }
  if ($("#rate"))
    $("#rate").onchange = () => {
      stopAudio();
      st.rate = Number($("#rate").value);
      save();
    };
  if ($("#specimen-study"))
    mountAtlas(
      $("#specimen-study"),
      plates.find((p) => p.id === id) || plates[0],
      back,
    );
  if ($("#model"))
    mountLab($("#model"), id, {
      start: activity?.trial,
      getTrials: () => st.trials[id] || [],
      setTrials: (list) => {
        if (list.length) st.trials[id] = list;
        else delete st.trials[id];
        save();
      },
      notify: toast,
      copy: copyLink,
    });
  document.title =
    (main.querySelector("h1")?.innerText.replaceAll("\n", " ") || "Course") +
    " · LifeStack";
  if (scroll) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
async function copyLink(url, message = "Link copied") {
  try {
    await navigator.clipboard.writeText(url);
    toast(message);
  } catch {
    modal(
      "Copy this link",
      '<input readonly aria-label="Link to copy" value="' + esc(url) + '">',
    );
    dialog.querySelector("input").select();
  }
}
function modal(title, html) {
  dialog.innerHTML = `<div class="modal-head"><h2 id="modal-title">${title}</h2><button class="icon" data-close aria-label="Close">${icon("X")}</button></div>${html}`;
  if (!dialog.open) dialog.showModal();
}
const search = () => searchDialog(modal);
function check(b) {
  const result = b.hasAttribute("data-decision")
    ? assessScenario(b, st)
    : assess(b, st);
  if (!result) return;
  save();
  if (route()[0] === "review" && result.right) {
    const root = b.closest(".quiz");
    root.insertAdjacentHTML(
      "afterend",
      '<button class="btn primary" data-next>Continue review →</button>',
    );
    root.nextElementSibling.focus({ preventScroll: true });
  }
  if ($("#round"))
    $("#round").dispatchEvent(new CustomEvent("decision", { detail: result }));
}
document.addEventListener("submit", (e) => {
  if (!e.target.matches("[data-apply]")) return;
  e.preventDefault();
  check(e.target);
});
document.addEventListener(
  "play",
  (e) => {
    if (!e.target.matches("audio,video")) return;
    stopAudio();
    document.querySelectorAll("audio,video").forEach((el) => {
      if (el !== e.target) el.pause();
    });
  },
  true,
);
async function loadFile(file) {
  if (!file) return;
  try {
    if (file.size > 6000000) throw Error("File too large");
    const next = restore(JSON.parse(await file.text()));
    modal(
      "Restore progress?",
      `<p>This backup contains ${next.done.length} completed lessons, ${next.saved.length} bookmarks, ${Object.keys(next.drafts).length} project drafts, ${Object.keys(next.portfolio.choices).length} portfolio selections, ${Object.keys(next.programs).length} code drafts and ${Object.keys(next.workshops).length} workshop records. It will replace the study data in this browser.</p><div class="actions"><button data-close class="btn secondary">Cancel</button><button id="restore" class="btn primary">Replace progress</button></div>`,
    );
    $("#restore").onclick = () => {
      st = next;
      save();
      render();
      toast("Progress restored");
    };
  } catch {
    toast("Invalid LifeStack backup. Your work is unchanged.");
  }
}
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button,a");
  if (!b) return;
  const d = b.dataset,
    [page, id] = route();
  if (b.matches("a.crumb") && !e.ctrlKey && !e.metaKey && !e.shiftKey)
    returnTo = b.hash;
  if (b.matches("dialog a,[data-close]")) dialog.close();
  if (b.matches(".skip")) {
    e.preventDefault();
    main.focus();
    return;
  }
  if (b.matches('a[href="#learn"]')) {
    filter = "All levels";
    if (page === "learn") render();
  }
  if ("search" in d) search();
  figureEvent(b, modal);
  if ("list" in d || "filter" in d) {
    if (d.filter) filter = d.filter;
    else {
      st.list = d.list === "1";
      save();
    }
    $("#catalog").innerHTML = catalog();
    $(
      '#catalog [aria-pressed="true"]' +
        (d.filter ? "[data-filter]" : "[data-list]"),
    ).focus({ preventScroll: true });
  }
  if (d.save) {
    st.saved = toggle(st.saved, d.save);
    save();
    const saved = st.saved.includes(d.save);
    b.setAttribute("aria-pressed", saved);
    if (page === "saved") render(false);
    toast(saved ? "Bookmark saved" : "Bookmark removed");
  }
  if (d.project) {
    st.projects = toggle(st.projects, d.project);
    save();
    b.textContent = st.projects.includes(d.project)
      ? "✓ Project complete · Undo"
      : "Mark project complete";
  }
  if (d.done) {
    st.done = toggle(st.done, id);
    save();
    const yes = st.done.includes(id);
    b.innerHTML = icon("Check") + (yes ? "Completed · Undo" : "Mark complete");
    b.className = "btn " + (yes ? "secondary" : "primary");
    const next = b.nextElementSibling;
    next.className = "btn " + (yes ? "primary" : "secondary");
    const m = findModule(id);
    $(".sticky progress").value = count(m);
    $("#reader-count").textContent = count(m) + " / " + m.lessons.length;
    const curr = $("[aria-current=step]");
    curr.innerHTML =
      (yes ? icon("Check", 16) : num(m.lessons.indexOf(findLesson(id)) + 1)) +
      " <span>" +
      findLesson(id).title +
      "</span>";
    toast(yes ? "Lesson completed" : "Completion removed");
  }
  if ("newTry" in d) {
    render();
    $(".dilemma button")?.focus();
  }
  if ("copyScenario" in d)
    copyLink(
      new URL("#scenario/" + id, new URL("./", location.href)).href,
      "Question link copied",
    );
  if ("answer" in d || "option" in d || "solution" in d || "decision" in d)
    check(b);
  if (d.jump) {
    const target = document.getElementById(d.jump);
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: "start" });
  }
  if (d.setting) {
    st[d.setting] = !st[d.setting];
    save();
    b.setAttribute("aria-pressed", String(st[d.setting]));
    $(".lesson-page").classList.toggle(
      d.setting === "large" ? "large-type" : "focus-mode",
      st[d.setting],
    );
  }
  if ("next" in d) render();
  if (b.id === "speak") readAloud(findLesson(id), st.rate, toast);
  if ("share" in d) copyLink(location.href);
  if ("journal" in d) await exportJournal(st);
  if ("export" in d)
    download(
      "lifestack-backup.json",
      JSON.stringify(st, null, 2),
      "application/json",
    );
  if ("import" in d) {
    const f = $("#file");
    f.value = "";
    f.onchange = () => loadFile(f.files[0]);
    f.click();
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "notes") {
    const id = route()[1];
    if (e.target.value) st.notes[id] = e.target.value;
    else delete st.notes[id];
    save();
  }
});
document.addEventListener("keydown", (e) => {
  if (
    (e.key === "/" ||
      ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) &&
    !dialog.open &&
    !e.target.matches("input,select,textarea")
  ) {
    e.preventDefault();
    search();
  }
});
// Back and Forward restore the position of that visit. Contextual back links
// return to the parent reading position even though they create a fresh entry.
const visits = new Map(),
  parents = new Map();
let visit, returnTo;
history.scrollRestoration = "manual";
function openPage(e) {
  if (visit) {
    visits.set(visit, scrollY);
    parents.set(new URL(e.oldURL).hash || "#learn", scrollY);
  }
  visit = visitKey();
  const target =
    visits.get(visit) ??
    (returnTo === location.hash ? parents.get(returnTo) : 0);
  returnTo = undefined;
  render();
  if (target > 0) window.scrollTo(0, target);
}
window.addEventListener("hashchange", openPage);
window.addEventListener("pagehide", () => {
  stopAudio();
  stopRunner();
});
openPage();
