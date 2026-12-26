import { labs } from "./labs.js";

export const trialLimit = 6;
export const defaults = (id) => ({
  values: labs[id].fields.map((f) => f[3] ?? 0),
  step: 0,
});
export function validateTrial(id, trial) {
  if (
    !Object.hasOwn(labs, id) ||
    !trial ||
    !Array.isArray(trial.values) ||
    trial.values.length !== labs[id].fields.length
  )
    throw Error("Unknown lab or controls");
  const { values, step } = trial;
  if (
    !Number.isInteger(step) ||
    step < 0 ||
    step > 2000 ||
    step % 50 !== 0 ||
    (id !== "diffusion" && step !== 0)
  )
    throw Error("Invalid walk length");
  const valid = values.every((v, i) => {
    if (!Number.isFinite(v)) return false;
    const [, lo, hi, , interval] = labs[id].fields[i];
    if (Array.isArray(lo))
      return Number.isInteger(v) && v >= 0 && v < lo.length;
    const ticks = (v - lo) / interval;
    return v >= lo && v <= hi && Math.abs(ticks - Math.round(ticks)) < 1e-7;
  });
  if (!valid) throw Error("Invalid lab setting");
  return { values: [...values], step };
}
export function decodeRun(id, query) {
  const raw = new URLSearchParams(query).get("run");
  if (raw === null) return null;
  if (raw.length > 100 || !/^-?\d+(?:\.\d+)?(?:,-?\d+(?:\.\d+)?)*$/.test(raw))
    throw Error("Malformed settings");
  const [version, step, ...values] = raw.split(",").map(Number);
  if (version !== 1) throw Error("Unknown settings version");
  return validateTrial(id, { step, values });
}
export const runKey = (trial) => [1, trial.step, ...trial.values].join(",");
export const runLink = (id, trial) => "#lab/" + id + "?run=" + runKey(trial);
export const replay = (id, trial, data) =>
  labs[id].draw(trial.values, { target: trial.step, data });
export function describeRun(id, trial) {
  const fields = labs[id].fields.map(([title, lo], i) => [
    title,
    Array.isArray(lo) ? lo[trial.values[i]] : trial.values[i],
  ]);
  if (id === "diffusion") fields.push(["Steps", trial.step]);
  return fields;
}
export function trialRecords(object) {
  if (object === null || typeof object !== "object" || Array.isArray(object))
    throw Error("Invalid trial list");
  const clean = {};
  for (const [id, list] of Object.entries(object)) {
    if (
      !Object.hasOwn(labs, id) ||
      !Array.isArray(list) ||
      list.length > trialLimit
    )
      throw Error("Unknown lab or too many trials");
    clean[id] = list.map((t) => validateTrial(id, t));
  }
  return clean;
}
