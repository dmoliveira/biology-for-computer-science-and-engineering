import {
  newQuickJSWASMModuleFromVariant,
  newVariant,
} from "quickjs-emscripten-core";
import release from "@jitl/quickjs-wasmfile-release-sync";

// No module loader or browser bindings. Every case has its own QuickJS context.
// The window also terminates the entire worker after a wall-clock timeout.
export function interpreter(wasmLocation) {
  return newQuickJSWASMModuleFromVariant(
    wasmLocation ? newVariant(release, { wasmLocation }) : release,
  );
}
export function runCase(engine, source, name, args, expected) {
  const ctx = engine.newContext();
  // Budget interpreter polls, so suspending a tab or sharing a slow device
  // cannot consume a short, valid function's allowance between instructions.
  let polls = 0;
  ctx.runtime.setMemoryLimit(6 * 1024 * 1024);
  ctx.runtime.setMaxStackSize(256 * 1024);
  ctx.runtime.setInterruptHandler(() => ++polls > 100);
  try {
    const result = ctx.evalCode(
      '"use strict";\n' +
        source +
        "\n;" +
        name +
        "(..." +
        JSON.stringify(args) +
        ");",
      "exercise.js",
      { type: "global" },
    );
    const h = result.error || result.value;
    try {
      if (result.error) {
        const message = ctx.getString(h).slice(0, 300);
        if (message.includes("interrupted"))
          throw Error(
            "Time limit reached. Check the stopping condition of each loop.",
          );
        throw Error(message || "The function raised an error.");
      }
      let value;
      if (ctx.eq(h, ctx.null)) value = null;
      else if (ctx.typeof(h) === "boolean") value = ctx.eq(h, ctx.true);
      else if (ctx.typeof(h) === "number") value = ctx.getNumber(h);
      else return { passed: false, actual: ctx.typeof(h) + " returned" };
      const passed =
        value === expected ||
        (typeof value === "number" &&
          typeof expected === "number" &&
          Math.abs(value - expected) <= 1e-7);
      return { passed, actual: String(value) };
    } finally {
      h.dispose();
    }
  } finally {
    ctx.dispose();
  }
}
export function runTests(engine, c, source) {
  if (typeof source !== "string" || source.length > 8000)
    throw Error("Use at most 8,000 characters.");
  return c.cases.map(([args, expected]) =>
    runCase(engine, source, c.name, args, expected),
  );
}
