import { labs } from "./labs.js";
import {
  defaults,
  decodeRun,
  runKey,
  runLink,
  describeRun,
  replay,
  trialLimit,
} from "./trials.js";
import { icon, esc } from "./ui.js";
import { download, csv } from "./files.js";

function table(rows, caption) {
  const row = (cells, tag) =>
    "<tr>" +
    cells
      .map((v) => "<" + tag + ">" + esc(String(v)) + "</" + tag + ">")
      .join("") +
    "</tr>";
  return `<div class="table-wrap" tabindex="0" role="region" aria-label="${caption}"><table><caption>${caption}</caption><thead>${row(rows[0], "th")}</thead><tbody>${rows
    .slice(1)
    .map((r) => row(r, "td"))
    .join("")}</tbody></table></div>`;
}
function control([name, lo, hi, v, step]) {
  const menu = Array.isArray(lo);
  return `<label><span>${name}<b aria-hidden="true"></b></span>${menu ? "<select>" + lo.map((o, i) => '<option value="' + i + '">' + esc(o) + "</option>").join("") + "</select>" : `<input type="range" min="${lo}" max="${hi}" step="${step}" value="${v}">`}</label>`;
}
function controls(id, lab) {
  const canPlay =
    lab.mode === "3D" || ["diffusion", "sampling", "lineage"].includes(id);
  return `<div class="controls">${lab.fields.map(control).join("")}
 <div class="actions">${id === "diffusion" ? '<button class="btn secondary" type="button" data-step>+50 steps</button>' : ""}
 ${canPlay ? `<button class="btn primary" type="button" data-run>${icon("Play", 15)}Play</button>` : ""}
 <button type="reset" class="btn secondary">${icon("RotateCcw", 16)}Reset</button></div></div>`;
}
export async function mountLab(
  host,
  id,
  { getTrials, setTrials, notify, copy, start = defaults(id) },
) {
  const lab = labs[id];
  let data;
  if (lab.load) {
    host.innerHTML = '<p role="status">Opening the field notebook…</p>';
    try {
      data = await lab.load();
    } catch {
      if (!host.isConnected) return;
      host.innerHTML =
        '<p role="alert">The field table could not load. Check your connection and retry.</p><button class="btn secondary">Retry</button>';
      host.querySelector("button").onclick = () =>
        mountLab(host, id, { getTrials, setTrials, notify, copy, start });
      return;
    }
    if (!host.isConnected) return;
  }
  const $ = (sel) => host.querySelector(sel);
  host.innerHTML = `<form class="experiment"><div class="stage">
 <svg viewBox="0 0 560 270" role="img" aria-label="${lab.title} model" aria-describedby="model-summary"></svg>
 <div><output id="model-summary" aria-live="polite"></output><div class="small lab-mean"></div></div>
 </div>${controls(id, lab)}</form>
 <div class="lab-tools actions">
 <button class="btn primary" data-record>${icon("Plus", 17)}Save trial</button>
 <button class="btn secondary" data-copy-run>${icon("Link2", 17)}Copy lab link</button>
 <button class="btn secondary" data-csv>${icon("Download", 17)}Data CSV</button>
 </div>
 <details data-model-table><summary>View data table</summary><div></div></details>
 <section class="trials"></section>`;
  const svg = $(".stage svg"),
    fields = [...host.querySelectorAll(".controls select,.controls input")];
  const runner = $("[data-run]"),
    trials = $(".trials"),
    result = $("output");
  const view = $("[data-model-table]");
  let state = { data },
    current,
    cells,
    summary,
    timer,
    direction = 1;
  function read() {
    return { values: fields.map((el) => +el.value), step: state.t ?? 0 };
  }
  function rows() {
    view.querySelector("div").innerHTML = view.open
      ? table(cells, lab.title + " · current measurements")
      : "";
  }
  function paint(action) {
    const settings = read();
    fields.forEach((el) => {
      if (el.type === "range")
        el.previousElementSibling.querySelector("b").textContent = el.value;
    });
    const [graphic, text, table, means] = lab.draw(
      settings.values,
      state,
      action,
    );
    current = read();
    cells = table;
    summary = text;
    svg.innerHTML = graphic;
    result.textContent = text;
    $(".lab-mean").textContent = means || "";
    if (view.open) rows();
    if ($("[data-step]")) $("[data-step]").disabled = current.step >= 2000;
    const now = $(".trials output");
    if (now) now.textContent = summary;
  }
  function compare() {
    const saved = getTrials();
    if (!saved.length) {
      trials.innerHTML = "";
      return;
    }
    const keys = describeRun(id, current).map(([k]) => k);
    const trialsData = saved.map((trial, i) => [
      i + 1,
      ...describeRun(id, trial).map(([, v]) => v),
      replay(id, trial, data)[1],
    ]);
    trials.innerHTML = `<div class="trial-title"><h2>Compare trials</h2><button class="text-btn" data-trial-csv>${icon("Download", 16)} Trials CSV</button></div>
   <div class="table-wrap" tabindex="0" role="region" aria-label="Saved trials"><table>
   <thead><tr><th>Trial</th>${keys.map((k) => "<th>" + k + "</th>").join("")}<th>Result</th><th>Controls</th></tr></thead>
   <tbody>${trialsData.map(([n, ...row], i) => `<tr><th scope="row">${n}</th>${row.map((v) => "<td>" + esc(String(v)) + "</td>").join("")}<td><div class="action-row"><button data-replay="${i}" class="text-btn" aria-label="Load trial ${n}">Load</button><button data-remove="${i}" class="icon" aria-label="Remove trial ${n}">${icon("Trash2", 16)}</button></div></td></tr>`).join("")}</tbody></table></div>
   <p class="small"><strong>Current result</strong> · <output aria-live="off">${esc(summary)}</output></p>`;
    $("[data-trial-csv]").onclick = () =>
      download(
        "lifestack-" + id + "-trials.csv",
        csv([
          ["Trial", ...keys, "Result", "Link"],
          ...trialsData.map((row, i) => [
            ...row,
            location.href.split("#")[0] + runLink(id, saved[i]),
          ]),
        ]),
        "text/csv;charset=utf-8",
      );
    trials.querySelectorAll("[data-replay]").forEach(
      (btn) =>
        (btn.onclick = () => {
          load(saved[+btn.dataset.replay]);
          $(".experiment").scrollIntoView({ block: "center" });
          fields[0].focus({ preventScroll: true });
          notify("Trial loaded");
        }),
    );
    trials.querySelectorAll("[data-remove]").forEach(
      (btn) =>
        (btn.onclick = () => {
          const key = runKey(saved[+btn.dataset.remove]);
          setTrials(getTrials().filter((t) => runKey(t) !== key));
          compare();
          ($("[data-replay]") || $("[data-record]")).focus({
            preventScroll: true,
          });
          notify("Trial removed");
        }),
    );
  }
  function stop() {
    if (!timer) return;
    clearInterval(timer);
    timer = null;
    result.setAttribute("aria-live", "polite");
    runner.innerHTML = icon("Play", 15) + "Play";
  }
  function load(t) {
    stop();
    direction = 1;
    state = { data, target: t.step };
    fields.forEach((el, i) => (el.value = t.values[i]));
    paint();
  }
  view.ontoggle = () => {
    stop();
    rows();
  };
  host.querySelector("form").onreset = (e) => {
    e.preventDefault();
    load(start);
  };
  host.oninput = () => {
    stop();
    paint();
  };
  if ($("[data-step]"))
    $("[data-step]").onclick = () => {
      stop();
      paint("step");
    };
  if (runner)
    runner.onclick = () => {
      if (timer) return stop();
      if (id === "diffusion" && current.step === 2000)
        load({ ...current, step: 0 });
      if (id === "lineage" && +fields[0].value === 4)
        load({ values: [0, +fields[1].value], step: 0 });
      result.setAttribute("aria-live", "off");
      runner.innerHTML = icon("Pause", 15) + "Pause";
      const interval =
        id === "diffusion"
          ? 220
          : id === "lineage"
            ? 850
            : id === "sampling"
              ? 170
              : 48;
      timer = setInterval(() => {
        if (!host.isConnected || document.hidden) return stop();
        if (id === "diffusion") {
          paint("step");
          if (current.step >= 2000) stop();
          return;
        }
        const el = fields[id === "lineage" ? 0 : id === "sampling" ? 2 : 1];
        if (+el.value >= +el.max || +el.value <= +el.min)
          direction = +el.value >= +el.max ? -1 : 1;
        el.value =
          +el.value +
          direction * (id === "lineage" ? 1 : id === "sampling" ? 15 : 2);
        paint();
        if (id === "lineage" && +el.value === 4) stop();
      }, interval);
    };
  if (lab.mode === "3D") {
    svg.classList.add("rotate");
    svg.onpointerdown = (e) => {
      stop();
      svg.setPointerCapture(e.pointerId);
      let x = e.clientX,
        y = e.clientY;
      svg.onpointermove = (m) => {
        if (!svg.hasPointerCapture(m.pointerId)) return;
        fields[1].value = +fields[1].value + (m.clientX - x) * 0.8;
        if (fields[2])
          fields[2].value = +fields[2].value + (y - m.clientY) * 0.8;
        x = m.clientX;
        y = m.clientY;
        paint();
      };
    };
    svg.onlostpointercapture = () => (svg.onpointermove = null);
  }
  $("[data-record]").onclick = () => {
    stop();
    const saved = getTrials();
    if (saved.some((t) => runKey(t) === runKey(current)))
      return notify("This trial is already saved");
    if (saved.length >= trialLimit)
      return notify("Six trials saved. Remove one to make room.");
    setTrials([...saved, current]);
    compare();
    notify("Trial saved on this device");
  };
  $("[data-copy-run]").onclick = () => {
    stop();
    copy(
      location.href.split("#")[0] + runLink(id, current),
      "Lab settings copied",
    );
  };
  $("[data-csv]").onclick = () => {
    stop();
    download("lifestack-" + id + ".csv", csv(cells), "text/csv;charset=utf-8");
  };
  let run;
  try {
    run = decodeRun(id, location.hash.split("?")[1]);
  } catch {
    notify("Invalid lab settings. Showing the starting example.");
  }
  load(run || start);
  compare();
}
