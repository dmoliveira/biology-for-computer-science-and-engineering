import { readFileSync } from "node:fs";
import { readSurvey } from "../src/experiments.js";
import { readIris } from "../src/observations.js";

// The classroom renderer and Node tests use the same checked-in CSVs as the browser.
const table = (name) =>
  readFileSync(
    new URL("../public/data/" + name + ".csv", import.meta.url),
    "utf8",
  );
export const datasets = {
  penguins: readSurvey(table("penguins")),
  iris: readIris(table("iris")),
};
