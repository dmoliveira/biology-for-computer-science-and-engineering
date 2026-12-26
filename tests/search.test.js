import test from "node:test";
import assert from "node:assert/strict";
import { searchCourse, glossaryMatches } from "../src/search.js";
import { lessons } from "../src/study.js";
test("Search combines words, recognizes diacritics, and ranks exact titles", () => {
  assert.equal(
    searchCourse("what makes something alive")[0].url,
    "lesson/life-1",
  );
  assert.equal(searchCourse("sAmPlIng and stripes")[0].url, "lab/sampling");
  assert(
    searchCourse("penguin Adélie", "Lab").some((x) => x.url === "lab/penguins"),
  );
  assert(searchCourse("shaded leaves").length);
  assert.equal(glossaryMatches("", "").length, 108);
  for (const l of lessons) {
    assert(glossaryMatches(l.term, "").includes(l));
    assert(
      searchCourse(l.title, "Lesson").some((x) => x.url === "lesson/" + l.id),
    );
  }
});
