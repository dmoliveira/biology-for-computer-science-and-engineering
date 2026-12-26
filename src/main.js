import {
  figure,
  figureEvent,
  plateFor,
  plates,
  atlasPage,
  mountAtlas,
} from "./atlas.js";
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
  schedule,
  due,
  resume,
  choices,
  terms,
  labFor,
} from "./study.js";
import { labs } from "./labs.js";
import { mountLab } from "./lab-view.js";
import "./lab.css";
import { films } from "./films.js";
import {
  icon,
  esc,
  repo,
  discussion,
  donate,
  num,
  art,
  filmPlayer,
} from "./ui.js";
const $ = (sel) => document.querySelector(sel);
const main = $("main"),
  dialog = $("dialog");
let st = fresh(),
  filter = "All levels",
  toastTimer,
  playing;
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
    if (
      !dialog.open &&
      !document.activeElement.matches("textarea,input,select") &&
      ["progress", "saved"].includes(route()[0])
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
const book = (id) =>
  `<button class="book icon" data-save="${id}" aria-label="Bookmark ${esc((findLesson(id) || findModule(id)).title)}" aria-pressed="${st.saved.includes(id)}" title="Toggle bookmark">${icon("Bookmark", 19)}</button>`;
const crumb = (url, title) =>
  `<a class="crumb" href="#${url}">${icon("ChevronLeft", 16)} ${title}</a>`;
function header(page) {
  const active =
    {
      lesson: "learn",
      module: "learn",
      plan: "learn",
      lab: "labs",
      film: "labs",
      atlas: "learn",
      review: "progress",
    }[page] || page;
  $("header").innerHTML =
    `<div class="wrap top">${brand}<nav aria-label="Main">${[
      ["learn", "BookOpen", "Learn"],
      ["labs", "FlaskConical", "Labs"],
      ["progress", "ChartNoAxesColumn", "My progress"],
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
  `<div class="wrap">${brand}<a href="#plan">Study plan</a><a href="#atlas">Visual atlas</a><a href="${repo}">GitHub ${icon("ArrowUpRight", 15)}</a><a href="${donate}">${icon("Heart", 16)} Support LifeStack</a></div>`;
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
  return `<div class="hero"><div class="wrap hero-inner"><div class="copy"><div class="eyebrow"><span></span>Interactive biology course</div><h1>Biology for<br><em>engineers</em><b>.</b></h1><p>Explore how life works through interactive models and hands-on exercises for computer science and engineering students.</p><div class="actions">${resumeLink()}<a class="btn secondary" href="#labs">${icon("FlaskConical")} Explore labs</a></div><div class="facts"><span>${icon("Layers", 17)} ${modules.length} modules</span><span>${icon("BookOpen", 17)} ${lessons.length} lessons</span><a href="#plan">${icon("Map", 17)} Study plan</a></div></div>${figure(plates[0], true)}</div></div>
<section class="wrap" id="catalog">${catalog()}</section>
<section class="wrap strip"><div><h2>Study over six terms</h2><p>Follow a weekly reading and project plan, or choose a module above.</p></div>${link("#plan", "View study plan")}</section>`;
}
const reading = (m, l) =>
  m.source === "stats"
    ? '<a href="https://www.ebi.ac.uk/training/online/courses/biostatistics-introduction/">EMBL-EBI · Biostatistics ↗</a> · <a href="https://openstax.org/books/introductory-statistics-2e/pages/1-2-data-sampling-and-variation-in-data-and-sampling">Sampling ↗</a>'
    : `<a href="https://openstax.org/books/biology-2e/pages/${l?.chapter ?? m.source}-chapter-summary">OpenStax Biology 2e · Chapter ${l?.chapter ?? m.source} ↗</a>${m.number === 4 ? ' · <a href="https://www.genome.gov/genetics-glossary">NHGRI glossary ↗</a>' : ""}`;
const lessonRow = (l, i) =>
  `<div class="lessonrow"><a href="#lesson/${l.id}"><span>${st.done.includes(l.id) ? icon("CircleCheck") : num(i + 1)}</span>${l.title}${icon("ChevronRight", 18)}</a>${book(l.id)}</div>`;
const sideLink = (url, i, title) =>
  `<a class="side-link" href="#${url}">${icon(i)}${title}${icon("ArrowRight", 16)}</a>`;
function moduleView(m) {
  const next = m.lessons.find((l) => !st.done.includes(l.id));
  return `<section class="wrap page">${crumb("learn", "All modules")}
<div class="modulehead"><div>${intro("Module " + num(m.number) + " · " + m.level + " · Term " + m.term, m.title, m.blurb)}<div class="actions">${link("#lesson/" + (next || m.lessons[0]).id, next ? (count(m) ? "Continue module" : "Start module") : "Revisit module", "primary")}${book(m.id)}</div></div>${art(m)}</div>
<div class="columns"><div><h2>Lessons <small>${count(m)} / ${m.lessons.length}</small></h2>${bar(count(m), m.lessons.length)}${m.lessons.map(lessonRow).join("")}<div class="panel project"><div class="eyebrow">Module project</div><h2>${m.project}</h2><p>${m.brief}</p><a class="side-link" href="${repo}/blob/main/docs/workbook.md#${num(m.number)}-${m.project.toLowerCase().replaceAll(" ", "-")}">${icon("BookOpen")} Guided project &amp; checkpoints ${icon("ArrowUpRight", 16)}</a><details><summary>Check your work</summary><p>State a prediction. Label every axis and unit. Include a worked case that someone else can repeat. Compare the result with your prediction and explain one way your model could fail.</p></details><button class="btn secondary" data-project="${m.id}">${st.projects.includes(m.id) ? "✓ Project complete · Undo" : "Mark project complete"}</button></div><div class="actions">${modules[m.number] ? link("#module/" + modules[m.number].id, "Next module · " + modules[m.number].title, "primary") : link("#plan", "Final portfolio", "primary")}</div></div>
<aside><div class="panel"><h3>Explore further</h3>${sideLink("lab/" + m.lab, "FlaskConical", labs[m.lab].title)}${films
    .filter((f) => findModule(f.lesson) === m)
    .map((f) => sideLink("film/" + f.name, "Film", f.title))
    .join(
      "",
    )}<p>${reading(m)}</p></div>${sideLink("community", "Users", "Share your project")}</aside></div></section>`;
}
const lecture = (l) => [l.title, l.body, l.example, l.exercise];
function stopAudio() {
  const old = playing;
  playing = null;
  if (old) window.speechSynthesis?.cancel();
  if ($("#speak")) $("#speak").innerHTML = icon("Volume2") + " Listen";
}
function readAloud(l) {
  if (playing) return stopAudio();
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance)
    return toast("Speech is unavailable here. Try the narrated films in Labs.");
  const parts = lecture(l).flatMap((s) => s.split(/(?<=[.?!])\s+(?=[A-Z])/));
  const voice = window.speechSynthesis
    .getVoices()
    .find((v) => v.localService && v.lang.startsWith("en"));
  function next() {
    if (!parts.length) return stopAudio();
    const u = new SpeechSynthesisUtterance(parts.shift());
    u.lang = "en-US";
    if (voice) u.voice = voice;
    u.rate = 0.95;
    playing = u;
    u.onend = () => {
      if (playing === u) next();
    };
    u.onerror = () => {
      if (playing === u) {
        stopAudio();
        toast("Speech is unavailable. Open Labs for recorded narration.");
      }
    };
    speechSynthesis.speak(u);
  }
  $("#speak").innerHTML = icon("Square", 15) + " Stop";
  next();
}
function quiz(l) {
  return `<section class="panel quiz" data-quiz="${l.id}"><div class="eyebrow">Knowledge check</div><h2>${l.question}</h2>${choices(
    l,
  )
    .map(
      (s, i) =>
        `<button data-answer="${i}"><span>${"ABC"[i]}</span>${s}</button>`,
    )
    .join("")}<p role="status"></p></section>`;
}
function lesson(l) {
  const m = findModule(l.id),
    i = m.lessons.indexOf(l);
  const done = st.done.includes(l.id),
    next = m.lessons[i + 1];
  const f = films.find((f) => f.lesson === l.id);
  st.last = l.id;
  save();
  return `<section class="wrap page">${crumb("module/" + m.id, m.title)}
 <div class="columns reading"><article><div class="eyebrow">Module ${num(m.number)} &nbsp; / &nbsp; Lesson ${i + 1} of ${m.lessons.length}</div><h1>${l.title}</h1><div class="actions"><button class="btn secondary" id="speak">${icon("Volume2")} Listen</button>${book(l.id)}<button data-share class="textbtn">Copy link</button></div>
 <p class="prose">${l.body}</p><div class="example"><h2 class="worked">Worked example</h2><p>${l.example}</p></div>
 ${plateFor(l.id) ? figure(plateFor(l.id)) : ""}
 ${f ? filmPlayer(f) : ""}
 ${sideLink("lab/" + m.lab + "/" + l.id, "FlaskConical", "Try the lab · " + labs[m.lab].title)}
 ${quiz(l)}
 <section class="practice"><h2>Try it yourself</h2><p>${l.exercise}</p><label for="notes">Your notes <small>Saved on this browser</small></label>
 <textarea id="notes" maxlength="5000" placeholder="Write a prediction, calculation or question…">${esc(st.notes[l.id] || "")}</textarea><details><summary>Compare with a worked answer</summary><p>${l.solution}</p></details></section>
 <p class="source">Further reading · ${reading(m, l)}</p><div class="actions"><button class="btn ${done ? "secondary" : "primary"}" data-done="${l.id}">${icon("Check")}${done ? "Completed · Undo" : "Mark complete"}</button>${link(next ? "#lesson/" + next.id : "#module/" + m.id, next ? "Next lesson" : "Module project", done ? "primary" : "secondary")}</div>
 </article><aside><div class="panel sticky"><h3>${m.title}</h3>${bar(count(m), m.lessons.length)}${m.lessons.map((item, k) => `<a class="chapter" ${l === item ? 'aria-current="step"' : ""} href="#lesson/${item.id}">${st.done.includes(item.id) ? icon("Check", 16) : num(k + 1)} <span>${item.title}</span></a>`).join("")}${sideLink("module/" + m.id, "PencilLine", "Module project")}<a class="chapter" href="${discussion}/categories/q-a">Ask the community ↗</a></div></aside></div></section>`;
}
function labIndex() {
  return `<section class="wrap page">${intro("Interactive library", "Labs & films", "Change a model, check a prediction or watch a short narrated explanation.")}<h2>Interactive labs</h2><div class="cards labs">${Object.entries(
    labs,
  )
    .map(
      ([id, l]) =>
        `<a class="panel labcard" href="#lab/${id}">${art(l)}<div><span class="eyebrow">${l.mode} model</span><h3>${l.title}</h3></div>${icon("ArrowUpRight")}</a>`,
    )
    .join(
      "",
    )}</div><h2>Short films</h2><div class="cards">${films.map((f) => `<a class="card film" href="#film/${f.name}"><img src="./films/${f.name}.jpg" alt=""><div class="desc"><h3>${icon("CirclePlay")}${f.title}</h3><p>${f.length} seconds · Captions &amp; audio</p></div></a>`).join("")}</div></section>`;
}
function labView(id, back) {
  const l = labs[id];
  return `<section class="wrap page">${findLesson(back) ? crumb("lesson/" + back, "Back to lesson") : crumb("labs", "All labs")}${intro(l.mode + " interactive lab", l.title, l.intro)}<div id="model"></div>${id === "penguins" ? `<div class="lab-links"><a download href="./data/penguins.csv">Download original CSV</a><a href="${repo}/tree/main/public/data">Sources and CC0 license ↗</a><a href="#lesson/data-6">Read the field study</a></div><p class="small">Kristen Gorman and Palmer Station LTER · 2007–2009 · Teaching data by Horst, Hill and Gorman</p>` : id === "prediction" ? '<p><a download href="./counts.csv">Download the synthetic counts (CSV)</a></p>' : ""}<details><summary>Explain the result</summary><p>${l.answer}</p></details><h2>Related modules</h2>${modules
    .filter((m) => m.lessons.some((l) => labFor(l) === id))
    .map((m) => sideLink("module/" + m.id, "BookOpen", m.title))
    .join("")}</section>`;
}
function filmView(f) {
  return `<section class="wrap page narrow">${crumb("labs", "Labs & films")}${intro("Short film · " + f.length + " seconds", f.title, f.summary)}${filmPlayer(f)}${sideLink("lesson/" + f.lesson, "BookOpen", findLesson(f.lesson).title)}</section>`;
}
function plan() {
  return `<section class="wrap page">${intro("Optional three-year path", "Study plan", "Two terms per year, two modules per term. Each module spans seven weeks. Study faster or start at any level. No previous biology is assumed.")}
 <p><a href="${repo}/blob/main/docs/workbook.md">Open the project workbook ↗</a></p>
 <div class="panel cadence"><div><h3>Weeks 1–5</h3><p>Take one lesson a week. Read the linked textbook chapter, solve the exercise from memory and explain it in your own words.</p></div><div><h3>Week 6</h3><p>Predict a lab outcome. Change one input, record three results and connect them to a previous module.</p></div><div><h3>Week 7</h3><p>Build the module project. Ask for a critique, revise one assumption and revisit due questions. Repeat for weeks 8–14.</p></div></div>
 ${[
   "Life & matter",
   "Cells & information",
   "Energy & signals",
   "Organisms & change",
   "Ecosystems & structure",
   "Modeling & evidence",
 ]
   .map(
     (s, i) =>
       `<section class="term"><div class="eyebrow">Year ${1 + Math.floor(i / 2)} · Term ${i + 1}</div><h2>${s}</h2>${modules
         .slice(i * 2, i * 2 + 2)
         .map((m) =>
           sideLink("module/" + m.id, "BookOpen", m.title + " · " + m.project),
         )
         .join("")}</section>`,
   )
   .join("")}
 <div class="panel"><h2>Final portfolio</h2><p>Choose one project from each year. Revisit your first model using a later technique. Share your predictions, code, figures, checks and a short account of what changed. Describe the limits of your evidence.</p>${link(discussion + "/categories/show-and-tell", "Share your work", "primary", "ArrowUpRight")}</div></section>`;
}
function progress() {
  const queue = due(st);
  const next = Math.min(...Object.values(st.reviews).map((r) => r.due));
  return `<section class="wrap page">${intro("Study dashboard", "My progress", "Work at your own pace. Mark lessons and projects complete as you finish them.")}
 <div class="stats panel"><div><strong>${st.done.length} / ${lessons.length}</strong>Lessons complete</div><div><strong>${st.projects.length} / ${modules.length}</strong>Projects complete</div><div><strong>${queue.length}</strong>Questions due</div>${resumeLink()}</div>
 <div class="columns"><div><h2>Course modules</h2>${modules.map((m) => `<a class="progressline" href="#module/${m.id}">${art(m)}<span>${m.title}${st.projects.includes(m.id) ? " ✓" : ""}${bar(count(m), m.lessons.length)}</span>${count(m)}/${m.lessons.length} ${icon("ChevronRight", 16)}</a>`).join("")}</div>
 <aside><div class="panel"><h3>Spaced review</h3><p>Checks return after 1, 3, 7, 14 and 30 days. Missed questions return immediately.</p>${queue.length ? link("#review", "Review " + queue.length + " due", "primary") : `<p>${Number.isFinite(next) ? "Next review · " + new Date(next).toLocaleDateString() : "Answer a lesson check to begin."}</p>`}</div>${sideLink("saved", "BookMarked", "Bookmarks & notes")}${sideLink("plan", "Map", "Study plan")}
 <div class="panel"><h3>Take your work with you</h3><p>Saved in this browser on this device. Clearing site data removes your work. Back up before moving devices.</p><button class="btn secondary" data-export>${icon("Download")} Export backup</button><button class="btn secondary" data-import>${icon("Upload")} Import backup</button><input id="file" hidden type="file" accept=".json,application/json"><p id="import-status" role="status"></p></div></aside></div></section>`;
}
function bookmarks() {
  const saved = st.saved.map(findLesson).filter(Boolean);
  const notes = lessons.filter((l) => st.notes[l.id]);
  return `<section class="wrap page">${intro("Study library", "Bookmarks & notes", "Use the bookmark on any module or lesson to keep it here.")}
 ${
   st.saved.length
     ? `<div class="cards">${modules
         .filter((m) => st.saved.includes(m.id))
         .map(card)
         .join("")}</div>${saved.map(lessonRow).join("")}`
     : "<p>No bookmarks yet.</p>" + link("#learn", "Browse modules")
 }
 <h2>My notes</h2>${notes.map((l) => `<a class="panel note" href="#lesson/${l.id}"><h3>${l.title}</h3><p>${esc(st.notes[l.id])}</p></a>`).join("") || "<p>Write a note in any lesson to find it here.</p>"}</section>`;
}
function community() {
  return `<section class="wrap page">${intro("LifeStack community", "Learn together", "Use GitHub Discussions to ask questions, swap project ideas and share what you built. Anyone can read. A GitHub account is needed to post.")}
 <div class="cards">${[
   [
     "q-a",
     "BookOpen",
     "Ask a question",
     "Link a lesson, show your reasoning and explain where you got stuck.",
   ],
   [
     "show-and-tell",
     "Microscope",
     "Share a project",
     "Present a prediction, a labeled diagram and a result someone else can reproduce.",
   ],
   [
     "ideas",
     "Compass",
     "Suggest an idea",
     "Propose an example, a lab or a better explanation for a difficult concept.",
   ],
 ]
   .map(
     ([id, i, t, p]) =>
       `<div class="panel">${icon(i, 32)}<h2>${t}</h2><p>${p}</p>${link(discussion + "/categories/" + id, "Open discussion", "secondary", "ArrowUpRight")}</div>`,
   )
   .join("")}</div>
 <section class="strip"><div><h2>Help improve LifeStack</h2><p>Be kind, cite sources and keep private data out of public posts. Your notes stay in your browser.</p></div>${link(repo + "/issues/new", "Report an issue", "secondary", "ArrowUpRight")}${link(donate, "Support the course", "primary", "Heart")}</section></section>`;
}
function render(scroll = true) {
  stopAudio();
  dialog.close();
  const [page = "learn", id, back] = route(),
    m = modules.find((m) => m.id === id),
    l = findLesson(id),
    f = films.find((f) => f.name === id);
  let html;
  switch (page) {
    case "":
    case "learn":
      html = home();
      break;
    case "plan":
      html = plan();
      break;
    case "atlas": {
      const plate = id ? plates.find((p) => p.id === id) : plates[0];
      if (plate) html = atlasPage(plate);
      break;
    }
    case "labs":
      html = labIndex();
      break;
    case "lab":
      if (Object.hasOwn(labs, id)) html = labView(id, back);
      break;
    case "film":
      if (f) html = filmView(f);
      break;
    case "module":
      if (m) html = moduleView(m);
      break;
    case "lesson":
      if (l) html = lesson(l);
      break;
    case "progress":
      html = progress();
      break;
    case "community":
      html = community();
      break;
    case "saved":
      html = bookmarks();
      break;
    case "review": {
      const q = due(st);
      html = `<section class="wrap page narrow">${crumb("progress", "My progress")}${intro("Spaced practice", "Review", q.length ? q.length + " questions due" : "You’re caught up.")}${q.length ? quiz(q[0]) + sideLink("lesson/" + q[0].id, "BookOpen", "Revisit lesson") : link("#progress", "My progress")}</section>`;
      break;
    }
  }
  header(page || "learn");
  main.innerHTML =
    html ||
    '<section class="wrap page"><h1>Page not found</h1>' +
      link("#learn", "Go to course") +
      "</section>";
  if ($("#specimen-study"))
    mountAtlas(
      $("#specimen-study"),
      plates.find((p) => p.id === id) || plates[0],
      back,
    );
  if ($("#model"))
    mountLab($("#model"), id, {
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
function search() {
  modal(
    "Search LifeStack",
    '<input type="search" aria-label="Search lessons and labs" placeholder="Try diffusion, neurons, probability…" id="query"><div id="results"></div>',
  );
  const input = $("#query");
  const index = [
    ...modules.map((m) => ["module", m.id, m.title, m.blurb + " " + m.project]),
    ...Object.entries(labs).map(([id, l]) => ["lab", id, l.title, l.intro]),
    ...films.map((f) => ["film", f.name, f.title, f.summary]),
    ...lessons.map((l) => [
      "lesson",
      l.id,
      l.title,
      l.body + " " + l.example + " " + l.exercise,
    ]),
  ];
  input.oninput = () => {
    const q = input.value.toLowerCase().trim();
    const results = index
      .filter((item) => item.slice(2).join(" ").toLowerCase().includes(q))
      .sort(
        (a, b) =>
          Number(b[2].toLowerCase().includes(q)) -
          Number(a[2].toLowerCase().includes(q)),
      );
    $("#results").innerHTML =
      results
        .map(
          ([type, id, title]) =>
            `<a href="#${type}/${id}"><small>${type}</small>${title}${icon("ChevronRight", 16)}</a>`,
        )
        .join("") || "<p>No matches. Try a shorter term.</p>";
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      $("#results a")?.click();
    }
  };
  input.oninput();
  input.focus();
}
function check(b) {
  const root = b.closest(".quiz"),
    l = findLesson(root.dataset.quiz),
    right = choices(l)[+b.dataset.answer] === l.answer;
  b.classList.add(right ? "right" : "wrong");
  schedule(st, l.id, right);
  save();
  const msg = root.querySelector("[role=status]");
  msg.textContent = right
    ? "Correct. This question is scheduled for review."
    : "Try again. " + l.example;
  if (right) {
    root.querySelectorAll("button").forEach((el) => (el.disabled = true));
    if (route()[0] === "review")
      root.insertAdjacentHTML(
        "afterend",
        '<button class="btn primary" data-next>Continue review →</button>',
      );
  }
}
async function loadFile(file) {
  if (!file) return;
  try {
    if (file.size > 2500000) throw Error("File too large");
    const next = restore(JSON.parse(await file.text()));
    modal(
      "Restore progress?",
      `<p>This backup contains ${next.done.length} completed lessons and ${next.saved.length} bookmarks. It will replace the study data in this browser.</p><div class="actions"><button data-close class="btn secondary">Cancel</button><button id="restore" class="btn primary">Replace progress</button></div>`,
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
    const curr = $("[aria-current=step]");
    curr.innerHTML =
      (yes ? icon("Check", 16) : num(m.lessons.indexOf(findLesson(id)) + 1)) +
      " <span>" +
      findLesson(id).title +
      "</span>";
    toast(yes ? "Lesson completed" : "Completion removed");
  }
  if ("answer" in d) check(b);
  if ("next" in d) render();
  if (b.id === "speak") readAloud(findLesson(id));
  if ("share" in d) copyLink(location.href);
  if ("export" in d) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(st, null, 2)], { type: "application/json" }),
    );
    a.download = "lifestack-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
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
    e.key === "/" &&
    !dialog.open &&
    !e.target.matches("input,select,textarea")
  ) {
    e.preventDefault();
    search();
  }
});
window.addEventListener("hashchange", () => render());
window.addEventListener("pagehide", stopAudio);
render();
