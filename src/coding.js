import { modules } from "./study.js";
import { challenges, challengeProgress, functionText } from "./challenges.js";
import { esc, icon, num } from "./ui.js";
import { download } from "./files.js";
import "./coding.css";

export function codeIndex(st) {
  const solved = Object.values(st.programs).filter((p) => p.passed).length;
  return `<section class="wrap page narrow programming">
 <a href="#practice" class="crumb">${icon("ChevronLeft", 16)} Practice</a>
 <div class="intro"><div class="eyebrow">JavaScript · ${solved} of ${modules.length} passed</div><h1>Biology in code</h1>
 <p>Write a small function, predict the output and compare it with four test cases. Each exercise connects a programming idea to a biological question. The starter code, hints and worked solution are here in your browser.</p></div>
 <details class="js-guide"><summary>New to JavaScript?</summary>
 <p>A function takes named inputs and returns a value. Read the inputs in order. Write <code>return</code> followed by the expression you want to calculate.</p>
 <pre><code>function twice(amount) {
  return 2 * amount;
}</code></pre>
 <p>For example, <code>twice(3)</code> returns 6. Use <code>let</code> for a variable you will update and <code>const</code> for a binding you keep. Arrays start at index 0. Compare values with <code>===</code>. A line beginning with <code>//</code> is a comment.</p>
 <p>Begin with the water ledger. Replace the comment with <code>return rootChange + transfer - loss;</code> and press Run tests. Try changing one sign. Which tests catch it?</p></details>
 ${modules.map((m) => `<a class="challenge-item" href="#code/${m.id}"><span>${num(m.number)}</span><div><strong>${challenges[m.id].title}</strong><small>${m.title} · ${challenges[m.id].concept}</small></div><span>${challengeProgress(m, st)} ${icon(st.programs[m.id]?.passed ? "CircleCheck" : "ChevronRight", 17)}</span></a>`).join("")}
 </section>`;
}
const status = (m, st) =>
  st.programs[m.id]?.passed
    ? "All tests passed on last run"
    : st.programs[m.id]
      ? "Draft stored in this browser"
      : "Starter code";
function testCases(c, results) {
  return c.cases
    .map(([args, want], i) => {
      const result = results?.[i],
        call =
          c.name + "(" + args.map((x) => JSON.stringify(x)).join(", ") + ")";
      return `<li><code>${esc(call)}</code><div>Expected <b>${String(want)}</b>
 ${!result ? "" : `<span class="${result.passed ? "pass" : "fail"}">${result.passed ? "Passed" : "Got " + esc(result.actual)}</span>`}</div></li>`;
    })
    .join("");
}
export function codePage(m, st) {
  const c = challenges[m.id],
    current = st.programs[m.id],
    next = modules[m.number];
  return `<section class="wrap page programming">
 <a class="crumb" href="#code">${icon("ChevronLeft", 16)} All code exercises</a>
 <div class="eyebrow">Exercise ${num(m.number)} · ${c.concept}</div><h1>${c.title}</h1>
 <div class="columns"><article>
 <p class="spec">${esc(c.prompt)}</p>
 <div class="editor"><div><label for="source">${icon("CodeXml", 17)} JavaScript</label><button type="button" data-starter>${icon("RotateCcw", 15)} Restore starter</button></div>
 <textarea id="source" rows="${Math.max(8, (current?.source ?? c.starter).split("\n").length + 2)}" spellcheck="false" autocapitalize="off" autocorrect="off" autocomplete="off" maxlength="8000" aria-describedby="code-state">${esc(current?.source ?? functionText(c))}</textarea>
 <div class="code-foot"><span id="code-state">${status(m, st)}</span><span>Ctrl / ⌘ + Enter to run</span></div></div>
 <div class="actions"><button class="btn primary" data-run-code>${icon("Play", 16)} Run tests</button><button class="text-btn" data-code-file>${icon("Download", 17)} Save as text</button></div>
 <p id="code-result" role="status"></p><button class="text-btn case-jump" data-jump="cases">View test cases ${icon("ChevronRight", 15)}</button>
 <p class="small">Use a synchronous function and return your result. Code runs on demand in a local interpreter with no page, file or network access. Your draft stays in this browser.</p>
 <details><summary>Get a hint</summary><p>${esc(c.hint)}</p></details>
 <details class="worked-code"><summary>Compare with a worked solution</summary>
 <pre tabindex="0" role="region" aria-label="Worked solution"><code>${esc(functionText(c, true))}</code></pre>
 <p>${esc(c.explain)}</p></details>
 <h2>Take it further</h2><p>${esc(c.extend)}</p>
 <div class="actions"><a class="btn secondary" href="#project/${m.id}">${icon("ClipboardList", 17)} Open project</a>
 ${next ? `<a class="text-btn" href="#code/${next.id}">Next exercise ${icon("ChevronRight", 16)}</a>` : ""}</div></article>
 <aside><section class="panel case-list" id="cases" tabindex="-1"><h2>Test cases</h2>
 <ol>${testCases(c)}</ol><p class="small">Numeric answers can differ by up to 0.0000001. Each case starts fresh.</p></section>
 <a class="side-link" href="#module/${m.id}">${icon("BookOpen")} ${m.title} ${icon("ArrowRight", 16)}</a>
 <a class="side-link" href="#project/${m.id}">${icon("ClipboardList")} ${m.project} ${icon("ArrowRight", 16)}</a></aside></div></section>`;
}
let stop;
export function stopRunner() {
  stop?.();
  stop = undefined;
}
export function mountCode(host, m, getState, save) {
  const $ = (s) => host.querySelector(s);
  const c = challenges[m.id],
    area = $("#source"),
    runner = $("[data-run-code]"),
    label = $("#code-state"),
    result = $("#code-result"),
    list = $(".case-list ol"),
    reset = $("[data-starter]");
  let original;
  function remember(passed = false) {
    const st = getState();
    if (area.value === functionText(c) && !passed) delete st.programs[m.id];
    else st.programs[m.id] = { source: area.value, passed };
    save();
    label.textContent = status(m, st);
  }
  function change() {
    stopRunner();
    result.textContent = "";
    list.innerHTML = testCases(c);
    remember();
    reset.disabled = original === undefined && area.value === functionText(c);
  }
  reset.disabled = area.value === functionText(c);
  reset.onclick = () => {
    const prev = area.value;
    area.value = original ?? functionText(c);
    original = original === undefined ? prev : undefined;
    reset.innerHTML =
      icon("RotateCcw", 15) +
      (original !== undefined ? " Undo reset" : " Restore starter");
    change();
    area.focus();
  };
  area.oninput = () => {
    if (original !== undefined) {
      original = undefined;
      reset.innerHTML = icon("RotateCcw", 15) + " Restore starter";
    }
    change();
  };
  area.onkeydown = (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      runner.click();
    }
  };
  $("[data-code-file]").onclick = () =>
    download("lifestack-" + m.id + ".js.txt", area.value);
  runner.onclick = () => {
    stopRunner();
    runner.disabled = true;
    result.className = "";
    result.textContent = "Running four tests…";
    list.innerHTML = testCases(c);
    const source = area.value;
    let worker, timer;
    function clean() {
      clearTimeout(timer);
      worker?.terminate();
      runner.disabled = false;
    }
    stop = clean;
    function error(text) {
      clean();
      result.className = "fail";
      result.textContent = text;
    }
    const unavailable = () =>
      error(
        "Could not load the JavaScript interpreter. Check your connection or browser’s WebAssembly support, then retry.",
      );
    try {
      worker = new Worker(new URL("./student.worker.js", import.meta.url), {
        type: "module",
      });
      worker.onmessage = ({ data }) => {
        clean();
        if (data.error) return error(data.error);
        if (!host.isConnected || area.value !== source) return;
        const good = data.results.filter((r) => r.passed).length,
          passed = good === c.cases.length;
        list.innerHTML = testCases(c, data.results);
        result.className = passed ? "pass" : "fail";
        result.textContent = passed
          ? "4 / 4 passed. " + c.explain
          : good +
            " / 4 passed. Inspect the returned values in Test cases and try again.";
        remember(passed);
      };
      worker.onerror = (e) => {
        e.preventDefault();
        unavailable();
      };
      worker.postMessage({ id: m.id, source });
      timer = setTimeout(
        () =>
          error(
            "The run took too long. Check your connection and loop conditions, then try again.",
          ),
        10000,
      );
    } catch {
      unavailable();
    }
  };
}
