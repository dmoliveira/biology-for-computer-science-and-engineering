import test from "node:test";
import assert from "node:assert/strict";
import { labs } from "../src/labs.js";
import { readFileSync } from "node:fs";
import { readSurvey } from "../src/experiments.js";
import {
  defaults,
  runLink,
  decodeRun,
  trialRecords,
  replay,
  describeRun,
} from "../src/trials.js";
import { csv } from "../src/files.js";
test("Links replay every control and stay below the trial limit", () => {
  const data = readSurvey(readFileSync("public/data/penguins.csv", "utf8"));
  for (const id of Object.keys(labs)) {
    const trial = defaults(id);
    if (id === "diffusion") trial.step = 100;
    const state = decodeRun(id, runLink(id, trial).split("?")[1]);
    assert.deepEqual(state, trial);
    assert.deepEqual(replay(id, state, data), replay(id, trial, data));
    assert(describeRun(id, state).length >= labs[id].fields.length);
  }
  assert.throws(() =>
    trialRecords({ scale: Array(7).fill(defaults("scale")) }),
  );
  for (const invalid of [
    "1,0,1,0",
    "1,0,1,32.5",
    "1,0,Infinity,32",
    "1,0,1,32,33",
    "1,0,1,32<",
    "0,0,1,32",
    "1,100,1,32",
    "1,0,-2,10",
    "1,0,11,32",
  ])
    assert.throws(() => decodeRun("scale", "run=" + invalid));
  assert.throws(() => decodeRun("diffusion", "run=1,100000000,2,2"));
  assert.throws(() => decodeRun("sampling", "run=1,-100,1,20,60"));
  assert.throws(() => trialRecords(JSON.parse('{"__proto__":[]}')));
  assert.equal(csv([["a,b", 'a"b', -1]]), '"a,b","a""b","-1"\r\n');
});
