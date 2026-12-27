import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { courseURL } from "../src/workbook.js";
import { findLesson, modules } from "../src/study.js";
import { workshops } from "../src/workshop-data.js";
import { methods, problemsPerMethod } from "../src/methods.js";
import { parts } from "../src/cell-syllabus.js";
import { cases } from "../src/cases.js";
import { labs } from "../src/labs.js";
import { films } from "../src/films.js";
import { decodeRun } from "../src/trials.js";
import plates from "../src/plates.json" with { type: "json" };

test("The README, teaching guide and workbook link to actual public pages and local files", () => {
  let external = 0,
    internal = 0;
  for (const file of [
    "README.md",
    "CONTRIBUTING.md",
    "docs/guide.md",
    "docs/workbook.md",
    "docs/media.md",
    "docs/art.md",
    "public/data/README.md",
    "public/data/iris.md",
  ]) {
    const doc = readFileSync(file, "utf8");
    for (const [, raw] of doc.matchAll(/\]\(([^\n\s)]+)\)/g)) {
      if (!raw.startsWith("https://")) {
        assert.ok(
          existsSync(resolve(dirname(file), raw.split("#")[0])),
          file + " missing " + raw,
        );
        continue;
      }
      if (!raw.startsWith(courseURL)) {
        external++;
        continue;
      }
      const [route, query] = new URL(raw).hash.slice(1).split("?");
      const [page, id] = route.split("/");
      if (["lesson", "scenario"].includes(page)) assert.ok(findLesson(id), raw);
      else if (["project", "module", "code"].includes(page) && id)
        assert.ok(
          modules.some((m) => m.id === id),
          raw,
        );
      else if (page === "workshop")
        assert.ok(Object.hasOwn(workshops, id), raw);
      else if (page === "lab") {
        assert.ok(Object.hasOwn(labs, id), raw);
        if (query) assert.ok(decodeRun(id, query));
      } else if (page === "case") assert.ok(cases[Number(id) - 1], raw);
      else if (page === "film")
        assert.ok(
          films.some((f) => f.name === id),
          raw,
        );
      else if (page === "math") {
        assert.ok(!id || Object.hasOwn(methods, id), raw);
        const index = route.split("/")[2];
        if (index)
          assert.ok(
            Number.isInteger(+index) &&
              +index >= 1 &&
              +index <= problemsPerMethod,
            raw,
          );
      } else if (page === "cell")
        assert.ok(!id || id === "route" || Object.hasOwn(parts, id), raw);
      else if (page === "atlas" && id)
        assert.ok(
          plates.some((p) => p.id === id),
          raw,
        );
      else
        assert.ok(
          [
            "",
            "learn",
            "plan",
            "glossary",
            "labs",
            "workshops",
            "scenarios",
            "practice",
            "code",
            "projects",
            "portfolio",
            "community",
            "progress",
            "saved",
            "atlas",
          ].includes(page),
          raw,
        );
      internal++;
    }
  }
  assert.ok(internal >= 115 && external >= 20);
});
