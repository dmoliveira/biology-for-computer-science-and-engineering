import { guide, template } from "./resources.js";
import { labs } from "./labs.js";
import { films } from "./films.js";
import { modules } from "./study.js";
import { art, icon, esc, num, repo, discussion, donate } from "./ui.js";

import "./hubs.css";

const filters = [
  ["", "All"],
  ["2d", "2D"],
  ["3d", "3D"],
  ["data", "Field data"],
  ["films", "Films"],
  ["trials", "My trials"],
];
export function labIndex(st, filter = "") {
  if (!filters.some(([key]) => key === filter)) return;
  const items = Object.entries(guide).filter(
    ([id]) =>
      !filter ||
      (filter === "trials"
        ? st.trials[id]?.length
        : labs[id].mode.toLowerCase() === filter),
  );
  const movies = !filter || filter === "films";
  return `<section class="wrap page media-library">
 <div class="intro"><div class="eyebrow">Interactive library</div><h1>Labs &amp; films</h1><p>Make a prediction before you change a control. Save trials to compare them, download a table or share the settings for someone else to replay.</p></div>
 <nav class="media-filters" aria-label="Filter labs and films">${filters.map(([key, title]) => `<a href="#labs${key ? "/" + key : ""}" ${filter === key ? 'aria-current="page"' : ""}>${title}</a>`).join("")}</nav>
 <div class="lab-shortcuts">${!filter || filter === "3d" ? `<a class="cell-entry" href="#cell">${icon("Box")} Inside an animal cell · 3D atlas ${icon("ArrowRight", 17)}</a>` : filter === "2d" ? `<a class="cell-entry" href="#cell?view=2d">${icon("Eye")} Inside an animal cell · Illustration ${icon("ArrowRight", 17)}</a>` : ""}
 ${filter === "films" ? "" : `<a class="cell-entry" href="#workshops">${icon("ClipboardList")} Lab workshops &amp; printable sheets ${icon("ArrowRight", 17)}</a>`}</div>
 ${
   items.length
     ? `<h2>Interactive labs <small>${items.length}</small></h2><div class="lab-grid">${items
         .map(([id, description]) => {
           const l = labs[id],
             n = st.trials[id]?.length || 0;
           return `<a class="panel labcard" href="#lab/${id}">${art(l)}<div><span class="eyebrow">${l.mode === "Data" ? "Field data" : l.mode + " model"}${n ? " · " + n + " saved" : ""}</span><h3>${l.title}</h3><p>${description}</p></div>${icon("ArrowUpRight", 18)}</a>`;
         })
         .join("")}</div>`
     : filter === "trials"
       ? '<h2>No saved trials yet</h2><p>Open any lab and choose Save trial. <a href="#labs">Browse labs</a>.</p>'
       : ""
 }
 ${movies ? `<h2>Short films <small>${films.length}</small></h2><div class="cards">${films.map((f) => `<a class="card film" href="#film/${f.name}"><img src="./films/${f.name}.jpg" alt="" loading="lazy"><div class="desc"><h3>${icon("CirclePlay")}${f.title}</h3><p>${f.length} seconds · Captions &amp; audio</p></div></a>`).join("")}</div>` : ""}
 </section>`;
}
const options = {
  "q-a": [
    "BookOpen",
    "Ask a question",
    "Link a lesson and show where your reasoning gets stuck.",
  ],
  "show-and-tell": [
    "Microscope",
    "Share a project",
    "Ask for feedback on a prediction, model or report.",
  ],
  ideas: [
    "Compass",
    "Suggest an idea",
    "Propose another way to explain a difficult concept.",
  ],
};
export function community(m) {
  return `<section class="wrap page community"><div class="intro"><div class="eyebrow">LifeStack community</div><h1>Learn together</h1>
 <p>Ask a question, share your work or help someone check an assumption. GitHub Discussions are public. You can read without an account and sign in to GitHub to post.</p></div>
 <div class="cards">${Object.entries(options)
   .map(
     ([slug, [symbol, title, body]]) =>
       `<a class="panel community-card" href="${discussion}/categories/${slug}">${icon(symbol, 29)}<h2>${title}</h2><p>${body}</p><span class="text-btn">Open discussions ${icon("ArrowUpRight", 16)}</span></a>`,
   )
   .join("")}</div>
 <div class="panel outline-maker"><div>
 <div class="eyebrow">Before you post</div><h2>Prepare a discussion</h2><p>Choose a topic and copy the outline to GitHub. Add your own words there. This outline includes only course links and prompts.</p>
 <label for="topic">Discussion type</label>
 <select id="topic">${Object.entries(options)
   .map(
     ([key, [, title]]) =>
       `<option value="${key}" ${m && key === "show-and-tell" ? "selected" : ""}>${title}</option>`,
   )
   .join("")}</select>
 <label for="topic-module">Module</label><select id="topic-module">${modules.map((mod) => `<option value="${mod.id}" ${m === mod ? "selected" : ""}>${num(mod.number)} · ${esc(mod.title)}</option>`).join("")}</select>
 </div><div><label for="outline">Markdown outline</label><textarea readonly id="outline" rows="11"></textarea>
 <div class="actions"><button class="btn primary" data-copy-topic>${icon("ClipboardList", 16)} Copy outline</button><a class="text-btn" id="topic-link" href="${discussion}">Open GitHub ${icon("ArrowUpRight", 16)}</a></div></div>
 </div>
 <a class="side-link" href="#portfolio">${icon("BookMarked", 17)} Prepare a portfolio for peer review ${icon("ArrowRight", 16)}</a>
 <section class="strip"><div><h2>Help improve LifeStack</h2><p>Be kind, cite sources and keep personal information, sensitive field locations and private backup files out of public posts.</p></div>
 <a href="${repo}/issues/new/choose" class="btn secondary">Report an issue ${icon("ArrowUpRight", 16)}</a>
 <a href="${donate}" class="btn primary">Support the course ${icon("Heart", 16)}</a></section>
 </section>`;
}
export function mountCommunity(host, notify) {
  const $ = (s) => host.querySelector(s);
  const topic = $("#topic"),
    module = $("#topic-module"),
    outline = $("#outline");
  function update() {
    outline.value = template(
      topic.value,
      modules.find((m) => m.id === module.value),
    );
    $("#topic-link").href = discussion + "/categories/" + topic.value;
  }
  topic.onchange = module.onchange = update;
  update();
  $("[data-copy-topic]").onclick = async () => {
    try {
      await navigator.clipboard.writeText(outline.value);
      notify("Outline copied");
    } catch {
      outline.focus();
      outline.select();
      notify("Select Copy to copy the outline");
    }
  };
}
