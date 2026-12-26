import {
  workshops,
  workshopPair,
  workshopLink,
  responseFields,
  fieldLabels,
} from "./workshop-data.js";
import { scenarios, scenarioMarks } from "./scenario-data.js";
import { mathStats } from "./math-state.js";
import { methods } from "./methods.js";
import { modules, findModule, findLesson, projectLabs } from "./study.js";
import { portfolioFields, portfolioYears, yearOf } from "./portfolio-data.js";
import { cases } from "./cases.js";
import { labs } from "./labs.js";
import { runLink, describeRun, replay } from "./trials.js";
import { repo, esc, num } from "./ui.js";

export const courseURL =
  "https://dmoliveira.github.io/biology-for-computer-science-and-engineering/";
export function readWorkbook(text) {
  const sections = text
    .replaceAll("\r", "")
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const [title, ...rest] = block.trim().split("\n");
      const [setup, ...checkpoints] = rest.join("\n").split(/^- \*\*/m);
      return {
        title,
        paragraphs: setup.trim().split(/\n\n+/),
        tasks: checkpoints.map((s) => s.trim().split("** ")),
      };
    });
  const rubric = sections
    .pop()
    .paragraphs[1].split("\n")
    .slice(2)
    .map((line) =>
      line
        .split("|")
        .slice(1, 3)
        .map((s) => s.trim()),
    );
  const fieldStudy = sections.pop();
  return { sections, fieldStudy, rubric };
}
export const labPath = (id, m) => "#lab/" + id + "/project-" + m.id;
export { projectLabs };
// Rendering is deliberately limited to the controlled links and code blocks in our own workbook.
export function blockHTML(body, m) {
  if (body.startsWith("```bash"))
    return (
      '<pre tabindex="0" role="region" aria-label="Example Node.js command"><code>' +
      esc(body.slice(7, -3).trim()) +
      "</code></pre>"
    );
  return (
    "<p>" +
    esc(body).replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, href) => {
      if (href.startsWith(courseURL + "#lab/")) {
        const id = href.slice((courseURL + "#lab/").length);
        return Object.hasOwn(labs, id)
          ? '<a href="' + labPath(id, m) + '">' + label + "</a>"
          : label;
      }
      if (href === "../public/counts.csv")
        return '<a download href="./counts.csv">' + label + "</a>";
      if (href === "../src/models.js") href = repo + "/blob/main/src/models.js";
      if (!href.startsWith(repo + "/")) return label;
      return '<a href="' + href + '">' + label + " ↗</a>";
    }) +
    "</p>"
  );
}
export const runSummary = (id, t) =>
  describeRun(id, t)
    .map(([name, v]) => name + " " + v)
    .join(" · ");
export const markSummary = (marks = []) => {
  const scores = marks.filter((v) => v !== null);
  return scores.length === 4
    ? scores.reduce((a, b) => a + b, 0) + " / 8 points"
    : scores.length + " / 4 scored";
};
// Quote a student's own words as Markdown code, including carriage returns in imported backups.
const quote = (text) =>
  text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map((line) => "    " + line)
    .join("\n");
const publicLink = (route, title) =>
  "[" + title + "](" + courseURL + "#" + route + ")";
const line = (text, yes) => "- [" + (yes ? "x" : " ") + "] " + text;
async function trialsMarkdown(ids, st) {
  const parts = [];
  for (const id of ids) {
    const list = st.trials[id];
    if (!list?.length) continue;
    const lab = labs[id];
    let data;
    if (lab.load)
      try {
        data = await lab.load();
      } catch {
        /* Preserve replay links without the external table. */
      }
    parts.push("### " + lab.title);
    list.forEach((t, i) => {
      const result =
        lab.load && !data
          ? "Reopen the trial to see the result."
          : replay(id, t, data)[1];
      parts.push(
        "- [Trial " +
          (i + 1) +
          "](" +
          courseURL +
          runLink(id, t) +
          ") · " +
          runSummary(id, t) +
          "\n  - " +
          result,
      );
    });
  }
  return parts.join("\n\n");
}
function review(m, st, rubric) {
  const parts = [
    line(publicLink("project/" + m.id, m.project), st.projects.includes(m.id)),
  ];
  if (st.drafts[m.id]) parts.push(quote(st.drafts[m.id]));
  if (st.scores[m.id])
    parts.push(
      "Self-assessment · " + markSummary(st.scores[m.id]),
      rubric
        .map(([k], i) => "- " + k + " · " + (st.scores[m.id][i] ?? "unscored"))
        .join("\n"),
    );
  return parts;
}
export async function projectReport(m, st, rubric) {
  const parts = [
    "# " + m.project,
    "LifeStack · Module " + num(m.number) + " · " + m.title,
    m.brief,
    ...review(m, st, rubric),
  ];
  const records = await trialsMarkdown(projectLabs(m), st);
  if (records) parts.push("## Related lab trials", records);
  return parts.join("\n\n") + "\n";
}
function workshopNotes(id, st) {
  const w = workshops[id],
    entry = st.workshops[id] ?? {};
  const parts = [
    line(publicLink("workshop/" + id, w.title), entry.done),
    w.question,
  ];
  workshopPair(id).forEach((t, i) =>
    parts.push(
      "[Trial " +
        "AB"[i] +
        "](" +
        courseURL +
        workshopLink(id, t) +
        ") · " +
        runSummary(id, t),
    ),
  );
  const prompts = [null, w.observe, null, w.reason, w.extend];
  responseFields.forEach((k, i) => {
    if (prompts[i]) parts.push(prompts[i]);
    parts.push(
      "**" + fieldLabels[i] + "**",
      entry[k] ? quote(entry[k]) : "_(No response)_",
    );
  });
  return parts;
}
export function workshopReport(id, st) {
  return (
    [
      "# " + workshops[id].title,
      "LifeStack · " + labs[id].title,
      ...workshopNotes(id, st),
    ].join("\n\n") + "\n"
  );
}
// Take the portfolio alone, never the rest of the study record.
// Use a Code block for learner text so a pasted image or link stays inert in Markdown.
export function portfolioMarkdown(portfolio, allDrafts = false) {
  const out = [allDrafts ? "## Portfolio drafts" : "# My biology portfolio"];
  const list = allDrafts
    ? modules.filter(
        (m) => portfolio.entries[m.id] || portfolio.choices[yearOf(m)] === m.id,
      )
    : portfolioYears
        .map((year) => modules.find((m) => m.id === portfolio.choices[year]))
        .filter(Boolean);
  for (const m of list) {
    const year = yearOf(m);
    const entry = portfolio.entries[m.id] || {};
    out.push(
      (allDrafts ? "### " : "## ") + "Year " + year + " · " + m.project,
      publicLink("project/" + m.id, m.title) +
        (allDrafts && portfolio.choices[year] !== m.id
          ? " · Unselected draft"
          : ""),
    );
    for (const [key, label] of Object.entries(portfolioFields)) {
      if (entry[key]?.trim()) out.push("**" + label + "**", quote(entry[key]));
    }
    if (entry.trial) {
      const { lab } = entry.trial;
      out.push(
        publicLink(
          runLink(lab, entry.trial).slice(1),
          "Replay " + labs[lab].title,
        ) +
          " · " +
          runSummary(lab, entry.trial),
      );
    }
  }
  if (portfolio.reflection.trim())
    out.push(
      (allDrafts ? "### " : "## ") + "Looking across projects",
      quote(portfolio.reflection),
    );
  return out.join("\n\n") + "\n";
}
export async function learningJournal(st, rubric) {
  const parts = [
    "# My LifeStack journal",
    st.done.length +
      " lessons complete · " +
      st.projects.length +
      " projects complete",
  ];
  if (
    st.portfolio &&
    (Object.keys(st.portfolio.entries).length ||
      Object.keys(st.portfolio.choices).length ||
      st.portfolio.reflection)
  )
    parts.push(portfolioMarkdown(st.portfolio, true));
  if (st.saved.length)
    parts.push(
      "## Bookmarks",
      st.saved
        .map(
          (id) =>
            "- " +
            publicLink(
              (findLesson(id) ? "lesson/" : "module/") + id,
              (findLesson(id) ?? findModule(id)).title,
            ),
        )
        .join("\n"),
    );
  for (const m of modules) {
    parts.push("## " + num(m.number) + " · " + m.title);
    for (const l of m.lessons) {
      parts.push(
        line(publicLink("lesson/" + l.id, l.title), st.done.includes(l.id)),
      );
      if (st.notes[l.id]) parts.push(quote(st.notes[l.id]));
    }
    parts.push(...review(m, st, rubric));
    if (st.programs[m.id])
      parts.push(
        line(
          publicLink("code/" + m.id, "JavaScript exercise"),
          st.programs[m.id].passed,
        ),
        quote(st.programs[m.id].source),
      );
  }
  if (Object.keys(st.scenarios).length) {
    parts.push(
      "## Scenario practice",
      Object.keys(scenarios)
        .filter((id) => st.scenarios[id])
        .map(
          (id) =>
            "- " +
            publicLink("scenario/" + id, scenarios[id].title) +
            " · " +
            scenarioMarks[st.scenarios[id]],
        )
        .join("\n"),
    );
  }
  if (Object.keys(st.workshops).length) {
    parts.push("## Lab workshops");
    for (const id of Object.keys(workshops))
      if (st.workshops[id])
        parts.push("### " + labs[id].title, ...workshopNotes(id, st));
  }
  if (Object.keys(st.math).length) {
    parts.push("## Math toolkit");
    for (const id of Object.keys(st.math)) {
      const stats = mathStats(st, id);
      parts.push(
        publicLink("math/" + id, methods[id].title) +
          " · " +
          stats.solved +
          " / " +
          stats.total +
          " solved · " +
          stats.first +
          " on the first try · " +
          stats.revisit +
          " to revisit",
      );
    }
  }
  parts.push("## Term case studies");
  cases.forEach((c, i) => {
    const log = st.investigations[i + 1];
    parts.push(line(publicLink("case/" + (i + 1), c.title), log?.done));
    if (log?.body) parts.push(quote(log.body));
  });
  const records = await trialsMarkdown(Object.keys(st.trials), st);
  if (records) parts.push("## Lab notebook", records);
  return parts.join("\n\n") + "\n";
}
