import { test } from "node:test";
import assert from "node:assert/strict";
import { challenges, functionText } from "../src/challenges.js";
import { modules } from "../src/study.js";
import { interpreter, runTests } from "../src/runner.js";
const engine = await interpreter();
test("Every JavaScript challenge provides four distinct cases passed by the worked solution", () => {
  assert.deepEqual(
    Object.keys(challenges),
    modules.map((m) => m.id),
  );
  for (const [id, c] of Object.entries(challenges)) {
    assert.equal(c.cases.length, 4);
    assert.equal(new Set(c.cases.map(([a]) => JSON.stringify(a))).size, 4);
    assert.ok(
      runTests(engine, c, functionText(c)).some((t) => !t.passed),
      id + " starter should leave work",
    );
    const report = runTests(engine, c, functionText(c, true));
    assert.ok(
      report.every((t) => t.passed),
      id + " " + JSON.stringify(report),
    );
  }
});
test("Code runs with a fresh global for each case, typed results, diagnostics, and a time limit", () => {
  const c = challenges.life;
  assert.equal(
    runTests(engine, c, 'function stored(){return "4"}')[0].passed,
    false,
  );
  const runs = runTests(
    engine,
    c,
    "function stored(){ globalThis.calls=(globalThis.calls||0)+1; return calls; }",
  );
  assert.ok(runs.every((r) => r.actual === "1"));
  for (const global of [
    "fetch",
    "document",
    "window",
    "require",
    "process",
    "localStorage",
    "importScripts",
    "postMessage",
  ])
    assert.ok(
      runTests(
        engine,
        c,
        "function stored(){return typeof " + global + " === 'undefined'}",
      ).every((r) => r.actual === "true"),
    );
  assert.throws(() => runTests(engine, c, "function stored("), /SyntaxError/);
  assert.throws(
    () => runTests(engine, c, "function stored(){while(true){}}"),
    /Time limit/,
  );
  assert.throws(() => runTests(engine, c, "x".repeat(8001)), /8,000/);
  assert.ok(runTests(engine, c, functionText(c, true)).every((r) => r.passed));
});
