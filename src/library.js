import { icon, esc, num } from "./ui.js";
import { modules, lessons, findModule } from "./study.js";
import { glossaryMatches, searchCourse } from "./search.js";

export function searchDialog(modal) {
  modal(
    "Search LifeStack",
    `<div class="search-input"><input type="search" maxlength="120" aria-label="Search lessons and labs" placeholder="Try leaf area, sampling, penguins…" id="query">
 <select aria-label="Search in" id="search-type"><option value="">All materials</option>${["Lesson", "Module", "Term", "Lab", "Workshop", "Scenario", "Atlas", "Film", "Project", "Exercise", "Method", "Case", "Guide"].map((s) => `<option value="${s}">${s === "Atlas" ? s : s + "s"}</option>`).join("")}</select></div>
 <p class="small" role="status" id="match-count"></p><div id="results"></div>`,
  );
  const input = document.getElementById("query"),
    scope = document.getElementById("search-type"),
    result = document.getElementById("results");
  function show() {
    const list = searchCourse(input.value, scope.value);
    const size = input.value || scope.value ? list.length : 9;
    document.getElementById("match-count").textContent =
      input.value || scope.value
        ? list.length + " match" + (list.length === 1 ? "" : "es")
        : "Quick links · Use ↑ ↓ to choose and Enter to open";
    result.innerHTML =
      list
        .slice(0, size)
        .map(
          (e) =>
            `<a href="#${e.url}"><small>${e.type}</small><span>${esc(e.title)}${e.subtitle ? `<span class="result-sub">${esc(e.subtitle)}</span>` : ""}</span>${icon("ChevronRight", 16)}</a>`,
        )
        .join("") || "<p>No results. Try one word or choose All materials.</p>";
    result.scrollTop = 0;
  }
  input.oninput = show;
  scope.onchange = show;
  input.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      result.querySelector("a")?.click();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      (e.key === "ArrowDown"
        ? result.firstElementChild
        : result.lastElementChild
      )?.focus();
    }
  };
  result.onkeydown = (e) => {
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const next =
      e.key === "ArrowDown"
        ? e.target.nextElementSibling
        : e.target.previousElementSibling;
    (next || input).focus();
  };
  show();
  input.focus();
}

function termCard(l) {
  const m = findModule(l.id);
  return `<article class="term-card"><a class="eyebrow" href="#module/${m.id}">${m.title}</a>
 <h2><a href="#glossary/${l.id}">${esc(l.term)}</a></h2><p>${esc(l.definition)}</p>
 <a class="text-btn" href="#lesson/${l.id}">${esc(l.title)} ${icon("ArrowRight", 16)}</a></article>`;
}
export function glossary(selected) {
  if (selected) {
    const m = findModule(selected.id);
    return `<section class="wrap page narrow definition-page"><a class="crumb" href="#glossary">${icon("ChevronLeft", 16)}All terms</a>
   <div class="eyebrow">Glossary · ${m.title}</div><h1>${esc(selected.term)}</h1><p class="large-definition">${esc(selected.definition)}</p>
   <div class="example"><h2 class="worked">In context</h2><p>${esc(selected.example)}</p></div>
   <div class="actions"><a class="btn primary" href="#lesson/${selected.id}">Read the lesson ${icon("ArrowRight", 17)}</a>
   <a class="btn secondary" href="#practice/cards/${m.id}">${icon("BookOpenText")} Practice terms</a></div>
   <h2>In the same module</h2>${m.lessons
     .filter((l) => l !== selected)
     .map(
       (l) =>
         `<a class="side-link" href="#glossary/${l.id}">${esc(l.term)} ${icon("ChevronRight", 16)}</a>`,
     )
     .join("")}</section>`;
  }
  return `<section class="wrap page"><div class="intro"><div class="eyebrow">Course reference</div><h1>Glossary</h1>
 <p>Look up a term, see a worked example or <a href="#practice/cards/all">practice with flashcards</a>.</p></div>
 <div class="search-input glossary-filter"><input id="glossary-input" aria-label="Filter terms and definitions" type="search" maxlength="120" placeholder="Filter ${lessons.length} terms…"><select id="glossary-scope" aria-label="Filter glossary by module"><option value="">All modules</option>${modules.map((m) => `<option value="${m.id}">${num(m.number)} · ${m.title}</option>`).join("")}</select></div>
 <p class="small" id="term-count" role="status"></p><div class="term-list"></div></section>`;
}
export function mountGlossary(host) {
  const search = host.querySelector("input"),
    select = host.querySelector("select"),
    list = host.querySelector(".term-list");
  function render() {
    const result = glossaryMatches(search.value, select.value);
    list.innerHTML =
      result.map(termCard).join("") ||
      "<p>No matching terms. Clear a filter to see more.</p>";
    host.querySelector("#term-count").textContent =
      result.length + " term" + (result.length === 1 ? "" : "s");
  }
  search.oninput = render;
  select.onchange = render;
  render();
}
