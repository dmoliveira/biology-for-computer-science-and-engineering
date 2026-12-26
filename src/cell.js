import { setFragment } from "./navigation.js";
import { icon, esc, num } from "./ui.js";
import { findLesson } from "./study.js";
import { parts, routeSteps, platePins, cargoPin } from "./cell-syllabus.js";
import { readingLinks } from "./reader.js";
import "./cell.css";

const control = (id, label, graphic) =>
  `<button class="icon" data-view="${id}" title="${label}" aria-label="${label}">${icon(graphic, 18)}</button>`;
export function cellPage(id) {
  if (id && !Object.hasOwn(parts, id) && id !== "route") return;
  return `<section class="wrap page anatomy">
 <a class="crumb" href="#atlas/cell">${icon("ChevronLeft", 16)} Visual atlas</a>
 <div class="scene-heading"><div><div class="eyebrow">Cell biology · Visual atlas</div>
 <h1>Inside an animal cell</h1></div>
 <div class="scene-options"><button class="text-btn" data-display>Illustration</button><button class="btn secondary" data-tour>${icon("Compass")} Follow a protein</button></div></div>
 <div class="scene-layout">
 <div class="scene">
 <div class="viewport">
 <canvas tabindex="0" aria-label="Rotatable animal cell cutaway. Use the arrow keys to rotate, plus or minus to zoom and Home to reset." aria-describedby="how-to-orbit"></canvas>
 <div class="cell-poster"><div class="cell-plate"><img src="./art/cell.webp" alt="Animal cell with a purple nucleus, blue rough ER, gold Golgi stacks, orange mitochondria and green outer membrane.">
 <div class="plate-spots" hidden>${Object.entries(platePins)
   .map(
     ([id, [x, y]]) =>
       `<button class="cell-spot" data-plate-part="${id}" aria-label="${parts[id].title} on the illustration" title="${parts[id].title}" style="left:${x}%;top:${y}%">${icon("Plus", 16)}</button>`,
   )
   .join("")}</div>
 <div class="cargo-pin" hidden aria-hidden="true"></div></div></div>
 <div class="part-marker" hidden></div>
 <div class="scene-tip" id="how-to-orbit" role="status">Preparing the cutaway…</div>
 <button class="isolate btn secondary" data-isolate hidden>Isolate</button>
 </div>
 <div class="scene-controls" hidden>
 <button class="text-btn" data-view="spin" aria-pressed="false">${icon("Play", 16)} Spin</button>
 <div class="action-row">${control("left", "Rotate left", "ChevronLeft")}${control("right", "Rotate right", "ChevronRight")}</div>
 <div class="action-row">${control("out", "Zoom out", "Minus")}<span id="magnification">100%</span>${control("in", "Zoom in", "Plus")}</div>
 <button class="text-btn" data-view="reset" aria-label="Reset view">${icon("RotateCcw", 17)}<span> Reset</span></button>
 </div></div>
 <div class="panel cell-guide"><div class="eyebrow">Explore structures</div>
 <div class="part-list">${Object.entries(parts)
   .map(
     ([id, p]) =>
       `<button data-piece="${id}" style="--swatch:${p.color}"><i></i>${p.title}</button>`,
   )
   .join("")}</div>
 <div id="explanation" aria-live="polite"></div></div></div>
 <p class="small scope-note">Schematic cutaway. Colors, positions, sizes and counts are illustrative. One cell can change shape, and its compartments move. This view shows a few representative structures.</p>
 <details><summary>Model notes and further reading</summary><p>The cut surface exposes structures at different depths. The membrane is shown as a rim, the ER as a few curved sheets and the cristae as ridges. Isolation recenters and rescales one example. The guided route describes a common path for soluble secreted proteins. Other cargo can have different destinations.</p>
 ${readingLinks(["4.3", "4.4"])}</details>
 <div class="actions"><a href="#atlas/cell" class="btn secondary">${icon("Eye", 17)} Labeled illustration</a><a href="#lesson/cells-1" class="text-btn">A tour of the cell ${icon("ArrowRight", 17)}</a></div>
 </section>`;
}
let cleanup;
export function disposeCell() {
  cleanup?.();
  cleanup = undefined;
}
export async function mountCell(host, id) {
  const $ = (s) => host.querySelector(s);
  const canvas = $("canvas"),
    tip = $(".scene-tip"),
    guide = $("#explanation"),
    start = $("[data-tour]"),
    alone = $("[data-isolate]"),
    display = $("[data-display]");
  let scene,
    illustrated =
      new URLSearchParams(location.hash.split("?")[1]).get("view") === "2d",
    unavailable = false,
    loading = false,
    current = id === "route" ? "er" : id,
    step = id === "route" ? 0 : -1,
    isolated = false,
    picked = null,
    closed = false;
  const lesson = (k) =>
    `<a class="side-link" href="#lesson/${k}">${icon("BookOpen", 16)}${esc(findLesson(k).title)}${icon("ChevronRight", 16)}</a>`;
  function show() {
    const tour = step !== -1;
    const flat = illustrated || unavailable;
    const interactive = !!scene && !flat;
    host.classList.toggle("flat", flat);
    host.classList.toggle("interactive", interactive);
    display.hidden = unavailable;
    display.innerHTML = flat
      ? icon("Box", 17) + " 3D model"
      : icon("Eye", 17) + " Illustration";
    $(".cell-poster").hidden = interactive;
    $(".scene-controls").hidden = !interactive;
    canvas.hidden = flat;
    if (!interactive) $(".part-marker").hidden = true;
    if (flat) {
      $(".plate-spots").hidden = tour;
      const marker = $(".cargo-pin");
      marker.hidden = !tour;
      if (tour) {
        const [x, y] = cargoPin(step);
        marker.style.left = x + "%";
        marker.style.top = y + "%";
        marker.textContent = String(step + 1);
      } else
        host
          .querySelectorAll("[data-plate-part]")
          .forEach((btn) =>
            btn.setAttribute(
              "aria-pressed",
              String(btn.dataset.platePart === current),
            ),
          );
      tip.textContent =
        (unavailable ? "3D unavailable. " : "") +
        (tour
          ? "Stop " + (step + 1) + " · " + parts[routeSteps[step][0]].title
          : "Choose a marked structure on the illustration.");
    } else
      tip.textContent = interactive
        ? "Drag or use arrow keys to rotate"
        : "Preparing the cutaway…";
    host.classList.toggle("touring", tour);
    if (tour) current = routeSteps[step][0];
    const p = parts[current];
    start.innerHTML =
      icon(tour ? "X" : "Compass", 18) +
      (tour ? " End tour" : " Follow a protein");
    host
      .querySelectorAll("[data-piece]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(b.dataset.piece === current)),
      );
    if (tour) {
      const [, heading, body] = routeSteps[step];
      guide.innerHTML = `<div class="eyebrow">Cargo route · ${num(step + 1)} / ${num(routeSteps.length)}</div><h2>${heading}</h2><p>${body}</p>
    <div class="actions"><button class="text-btn" data-tour-step="-1" ${step === 0 ? "disabled" : ""}>${icon("ChevronLeft", 15)} Back</button>
    <button class="btn primary" data-tour-step="1">${step === routeSteps.length - 1 ? "Finish tour" : "Next stop"} ${icon("ArrowRight", 16)}</button></div>`;
    } else if (p) {
      guide.innerHTML = `<h2>${p.title}</h2><p>${p.explanation}</p><p class="try-it">${p.prompt}</p>${lesson(p.lesson)}`;
    } else {
      guide.innerHTML = `<h2>Look inside</h2><p>Choose a structure to see what it does.<span class="orbit-intro"> Turn the cutaway to look behind the nucleus or isolate a single part.</span></p>
    <p class="try-it">Try following a protein from the rough ER to the cell surface. Once inside the ER, how many times will it enter the cytosol, the fluid around the organelles?</p>
    <details><summary>Check your prediction</summary><p>Zero in this example. The cargo remains inside membrane-bound spaces until it is released outside the cell.</p></details>`;
    }
    alone.hidden = !interactive || !p || tour;
    alone.textContent = isolated ? "Whole cell" : "Isolate";
    alone.setAttribute("aria-pressed", String(isolated));
    const suffix = tour ? "route" : current;
    setFragment(
      host,
      "#cell" + (suffix ? "/" + suffix : "") + (illustrated ? "?view=2d" : ""),
    );
    if (interactive)
      scene.focusOn(
        current,
        (tour && routeSteps[step][3]) || picked || p?.pin,
        isolated,
      );
  }
  function select(next, point = null) {
    current = !point && current === next && step < 0 ? undefined : next;
    picked = point;
    isolated = false;
    step = -1;
    show();
  }
  function fallback() {
    if (closed) return;
    canvas.removeEventListener("webglcontextlost", fallback);
    unavailable = true;
    scene?.dispose();
    scene = undefined;
    isolated = false;
    show();
  }
  function view({ zoom, spin }) {
    const spinButton = $('[data-view="spin"]');
    if (String(spin) !== spinButton.getAttribute("aria-pressed")) {
      spinButton.setAttribute("aria-pressed", String(spin));
      spinButton.innerHTML =
        icon(spin ? "Pause" : "Play", 16) + (spin ? " Pause" : " Spin");
    }
    $("#magnification").textContent = Math.round(zoom * 100) + "%";
    $('[data-view="out"]').disabled = zoom <= 0.75;
    $('[data-view="in"]').disabled = zoom >= 2.25;
  }
  host.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if ("display" in d) {
      illustrated = !illustrated;
      isolated = false;
      picked = null;
      if (illustrated) scene?.action("reset");
      show();
      if (!illustrated) startModel();
    }
    if (d.platePart) select(d.platePart);
    if (d.view) scene?.action(d.view);
    if (d.piece) select(d.piece);
    if ("isolate" in d) {
      isolated = !isolated;
      show();
    }
    if ("tour" in d) {
      isolated = false;
      picked = null;
      step = step < 0 ? 0 : -1;
      current = undefined;
      show();
      if (step !== -1 && window.matchMedia("(max-width: 900px)").matches)
        $(".scene").scrollIntoView({ block: "start" });
    }
    if (d.tourStep) {
      step += +d.tourStep;
      if (step >= routeSteps.length) {
        step = -1;
        current = undefined;
      }
      show();
      const back = d.tourStep === "-1" && step > 0;
      const next = guide.querySelector(
        back ? '[data-tour-step="-1"]' : '[data-tour-step="1"]',
      );
      if (next) next.focus();
      else start.focus();
    }
  };
  cleanup = () => {
    closed = true;
    canvas.removeEventListener("webglcontextlost", fallback);
    scene?.dispose();
  };
  show();
  if (!illustrated) await startModel();
  async function startModel() {
    if (scene || unavailable || closed || loading) return;
    loading = true;
    try {
      const gl = canvas.getContext("webgl2", {
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
      if (!gl) {
        fallback();
        return;
      }
      const { createScene } = await import("./cell-scene.js");
      if (closed || !host.isConnected) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return;
      }
      scene = createScene(canvas, gl, $(".part-marker"), select, view);
      canvas.addEventListener("webglcontextlost", fallback);
      show();
    } catch (err) {
      console.warn("3D cell view unavailable", err);
      fallback();
    } finally {
      loading = false;
    }
  }
}
