import workshopData from "./workshops.json" with { type: "json" };
import { describeRun, validateTrial, runLink } from "./trials.js";
export const workshops = workshopData;
export const workshopIds = Object.keys(workshops);
export const workshopFor = (l) =>
  workshopIds.find((id) => workshops[id].lesson === l.id);
export const bookRoot = "./output/pdf/";
export const studentBook = bookRoot + "lifestack-investigations.pdf";
export const teachingBook = bookRoot + "lifestack-teaching-notes.pdf";
export const responseFields = [
  "prediction",
  "trialA",
  "trialB",
  "interpretation",
  "extension",
];
export const fieldLabels = [
  "Prediction",
  "Trial A",
  "Trial B",
  "Interpretation",
  "Further test",
];
export const workshopPair = (id) =>
  workshops[id].values.map((values, i) =>
    validateTrial(id, { values, step: workshops[id].steps?.[i] ?? 0 }),
  );
export function workshopFields(id) {
  const [a, b] = workshopPair(id).map((t) => describeRun(id, t));
  return a.map(([label, value], i) => [label, value, b[i][1]]);
}
export function workshopLink(id, t) {
  return runLink(id, t).replace("?run=", "/workshop?run=");
}
export function restoreWorkshops(data) {
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw Error("Invalid workshops");
  const result = {};
  for (const [id, row] of Object.entries(data)) {
    if (
      !Object.hasOwn(workshops, id) ||
      !row ||
      typeof row !== "object" ||
      Array.isArray(row) ||
      typeof row.done !== "boolean"
    )
      throw Error("Invalid workshop");
    const saved = { done: row.done };
    for (const field of responseFields) {
      if (row[field] === undefined) continue;
      if (typeof row[field] !== "string" || row[field].length > 2400)
        throw Error("Invalid workshop response");
      saved[field] = row[field];
    }
    result[id] = saved;
  }
  return result;
}
