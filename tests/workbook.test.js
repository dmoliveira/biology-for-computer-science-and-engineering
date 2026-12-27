import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { modules, fresh } from "../src/study.js";
import { defaults, runLink } from "../src/trials.js";
import {
  readWorkbook,
  blockHTML,
  projectLabs,
  projectReport,
  learningJournal,
  markSummary,
} from "../src/workbook.js";
const text = readFileSync(
  new URL("../docs/workbook.md", import.meta.url),
  "utf-8",
);
const { sections, fieldStudy, rubric } = readWorkbook(text);
test("The 24 projects render the same checkpoints, links and rubric as the repository", () => {
  assert.equal(sections.length, modules.length);
  assert.equal(rubric.length, 4);
  assert.equal(fieldStudy.title, "Field study with real observations");
  for (const [i, s] of [...sections, fieldStudy].entries()) {
    const m = modules[i] ?? modules[11];
    if (i < sections.length)
      assert.equal(
        s.title,
        String(m.number).padStart(2, "0") + " " + m.project,
      );
    assert.deepEqual(
      s.tasks.map((t) => t[0]),
      ["Check", "Extend", "Submit"],
    );
    assert.ok(s.tasks.every(([, text]) => text.length > 12));
    const blocks = [
      ...s.paragraphs,
      ...s.tasks.map(([label, text]) => label + " " + text),
    ];
    const markup = blocks.map((p) => blockHTML(p, m)).join("");
    assert.doesNotMatch(markup, /\]\(|```|<\w+\s+on\w+=/);
    for (const [, id] of markup.matchAll(/href="#lab\/([a-z]+)\//g)) {
      assert.ok(projectLabs(m).includes(id), s.title + " links to " + id);
    }
    assert.equal(
      (markup.match(/<a /g) ?? []).length,
      (blocks.join("").match(/\]\(/g) ?? []).length,
    );
  }
});
test("Report exports stay in the selected module. Markdown journal preserves all personal work as text.", async () => {
  const st = fresh();
  st.drafts.plants =
    "Water budget\n\n![image](https://example.com)\r<script>text</script>";
  st.notes["life-2"] = "private lesson notes";
  st.projects.push("plants");
  st.scores.plants = [2, 2, 1, 0];
  st.saved = ["plants", "life-2"];
  st.trials.leaf = [defaults("leaf")];
  st.trials.diffusion = [defaults("diffusion")];
  const out = await projectReport(modules[12], st, rubric);
  assert.ok(out.includes(runLink("leaf", defaults("leaf"))));
  assert.match(out, /5 \/ 8 points/);
  assert.match(out, /    !\[image\]/);
  assert.match(out, /\n    <script>/);
  assert.doesNotMatch(out, /private lesson notes|#lab\/diffusion/);
  const all = await learningJournal(st, rubric);
  assert.match(all, /    private lesson notes/);
  assert.match(all, /\[x\] \[Balance a leaf budget\]/);
  assert.match(all, /#lab\/diffusion\?run=/);
  assert.equal(markSummary([null, 0, 2, 1]), "3 / 4 scored");
});
