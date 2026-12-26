import { methods, methodIds, problemsPerMethod } from "./methods.js";

// The index identifies a reproducible problem. An attempt never adds a new
// entry to the denominator. Keep the best completed result across revisits.
export const marks = [
  "Untried",
  "Revisit",
  "Solved after practice",
  "Solved on first try",
];
export function readMath(data) {
  if (!data || Array.isArray(data) || typeof data !== "object")
    throw Error("Invalid math records");
  const out = {};
  for (const [id, row] of Object.entries(data)) {
    if (
      !Object.hasOwn(methods, id) ||
      !Array.isArray(row) ||
      row.length !== problemsPerMethod ||
      !Array.from(row).every(
        (x) => Number.isInteger(x) && x >= 0 && x < marks.length,
      )
    )
      throw Error("Invalid math practice");
    out[id] = row.slice();
  }
  return out;
}
export function mathMarks(st, id) {
  return st.math[id] || Array(problemsPerMethod).fill(0);
}
export function markMath(st, id, index, solved) {
  if (
    !Object.hasOwn(methods, id) ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= problemsPerMethod
  )
    throw Error("Unknown problem");
  const row = (st.math[id] ??= mathMarks(st, id));
  const prior = row[index];
  if (prior < 2) row[index] = solved ? (prior === 0 ? 3 : 2) : 1;
  return row[index];
}
export function mathStats(st, id) {
  const row = id
    ? mathMarks(st, id)
    : methodIds.flatMap((k) => mathMarks(st, k));
  const solved = row.filter((code) => code >= 2).length;
  const first = row.filter((code) => code === 3).length;
  return {
    solved,
    first,
    total: row.length,
    revisit: row.filter((x) => x === 1).length,
  };
}
export function nextMath(st, id, start = -1) {
  const codes = mathMarks(st, id);
  for (let i = 1; i <= codes.length; i++) {
    const idx = (start + i) % codes.length;
    if (codes[idx] < 2 && idx !== start) return idx;
  }
  return -1;
}
