import wasm from "@jitl/quickjs-wasmfile-release-sync/wasm?url";
import { interpreter, runTests } from "./runner.js";
import { challenges } from "./challenges.js";
self.onmessage = async ({ data: { id, source } }) => {
  try {
    const engine = await interpreter(wasm);
    self.postMessage({ results: runTests(engine, challenges[id], source) });
  } catch (error) {
    self.postMessage({
      error: String(error?.message || "Unable to start the interpreter.").slice(
        0,
        320,
      ),
    });
  }
};
