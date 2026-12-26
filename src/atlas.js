import { setFragment } from "./navigation.js";
import { icon, esc, num } from "./ui.js";
import plates from "./plates.json" with { type: "json" };
import { findLesson } from "./study.js";
export { plates };
export const plateFor = (id) => plates.find((p) => p.lesson === id);

export function figure(plate = plates[0], pager = false) {
  const { id, parts, title, alt } = plate;
  const i = plates.indexOf(plate);
  const arrows = pager
    ? `<div class="plate-pager">
 <button aria-label="Previous illustration" data-turn="-1">${icon("ChevronLeft", 17)}</button>
 <button aria-label="Next illustration" data-turn="1">${icon("ChevronRight", 17)}</button>${id === "cell" ? `<a class="model-shortcut" href="#cell" aria-label="Explore the animal cell in 3D">${icon("Box", 16)} 3D</a>` : ""}</div>`
    : "";
  const paths = parts
    .map(([, , x, y, a, b]) => {
      const px = (0.14 + (0.72 * x) / 100) * 600,
        py = (0.135 + (0.72 * y) / 100) * 400;
      const ex = a * 6,
        ey = b * 4 + (b < 40 ? 15 : -15);
      return `<path d="M${px} ${py} L${ex} ${(py + ey) / 2} V${ey}" stroke="#305c52" fill="none" stroke-width="1.4"/><circle cx="${px}" cy="${py}" r="5.5" fill="#174f44" stroke="white" stroke-width="2.6"/>`;
    })
    .join("");
  return `<figure class="cell" data-plate="${id}"><div class="specimen"><div class="orbit"></div><img src="./art/${id}.webp" alt="${esc(alt)}"><svg class="pointers" aria-hidden="true" viewBox="0 0 600 400">${paths}</svg>
 ${parts.map(([s, , , , a, b], j) => `<button data-part="${j}" style="left:${a}%;top:${b}%">${s} ${icon("Plus", 13)}</button>`).join("")}</div>
 <figcaption><span>Fig. ${num(i + 1)}</span><a href="#atlas/${id}" aria-label="Explore ${title} in the visual atlas">${title}</a><button data-enlarge aria-label="Enlarge ${title}">${icon("Maximize2", 15)}</button></figcaption>${arrows}</figure>`;
}

export function figureEvent(button, modal) {
  const frame = button.closest("[data-plate]");
  if (!frame) return;
  const plate = plates.find((p) => p.id === frame.dataset.plate),
    d = button.dataset;
  if (d.turn) {
    const next =
      plates[
        (plates.indexOf(plate) + Number(d.turn) + plates.length) % plates.length
      ];
    frame.outerHTML = figure(next, true);
    document
      .querySelector(`[data-turn="${d.turn}"]`)
      .focus({ preventScroll: true });
  } else if ("part" in d) {
    const [title, body] = plate.parts[d.part];
    modal(
      title,
      `<p>${body}</p><div class="actions"><a href="#atlas/${plate.id}/${+d.part + 1}" class="btn primary">Explore the drawing ${icon("ArrowRight", 17)}</a><a href="#lesson/${plate.lesson}" class="btn secondary">Read lesson</a>${plate.id === "cell" ? `<a href="#cell/${["nucleus", "mitochondrion", "golgi", "membrane", "er"][d.part]}" class="text-btn">${icon("Box", 16)} Inspect in 3D</a>` : ""}</div>`,
    );
  } else if ("enlarge" in d) {
    modal(
      plate.title,
      `<img class="zoom" src="./art/${plate.id}.webp" alt="${esc(plate.alt)}"><p class="small">Illustration · Schematic, scales and colors simplified</p><a class="btn primary" href="#atlas/${plate.id}">Open visual atlas ${icon("ArrowRight", 17)}</a>` +
        plate.parts
          .map(([t, body]) => `<p><strong>${t}</strong> · ${body}</p>`)
          .join(""),
    );
  }
}
export function atlasPage(plate) {
  return `<section class="wrap page atlas">
 <div class="eyebrow">Interactive illustrations</div><h1>Visual atlas</h1>
 <nav class="plate-tabs" aria-label="Illustrations">${plates.map((p) => `<a ${p === plate ? 'aria-current="page"' : ""} href="#atlas/${p.id}"><img alt="" src="./art/${p.id}.webp">${p.title}</a>`).join("")}</nav>
 ${plate.id === "cell" ? `<a href="#cell" class="cell-entry">${icon("Box")} Open the 3D animal cell ${icon("ArrowRight", 17)}</a>` : ""}
 <section id="specimen-study"></section>
 <p class="small">Illustrations are schematic. Colors and proportions are simplified to help you locate structures.</p></section>`;
}
export function mountAtlas(host, plate, part) {
  const { parts, id, lesson, title, alt } = plate;
  let selected = parts[Number(part) - 1] ? Number(part) - 1 : 0;
  let practice = false,
    order = [],
    missed = new Set(),
    step = 0;
  const choose = (i) => {
    selected = i;
    if (!practice) setFragment(host, "#atlas/" + id + "/" + (i + 1));
  };
  function draw() {
    const [term, body] = parts[selected];
    const done = practice && step === order.length;
    host.innerHTML = `<div class="atlas-drawing">
   <div class="atlas-top"><span class="eyebrow">Fig. ${num(plates.indexOf(plate) + 1)}</span><span>${title}</span></div>
   <div class="pin-map"><img src="./art/${id}.webp" alt="${esc(alt)}">
   ${parts.map(([t, , x, y], i) => (practice ? (selected === i && !done ? `<span class="pin point" style="left:${x}%;top:${y}%" aria-hidden="true">?</span>` : "") : `<button class="pin" style="left:${x}%;top:${y}%" data-pin="${i}" aria-pressed="${i === selected}" aria-label="${i + 1}. ${t}">${i + 1}</button>`)).join("")}</div></div>
   <div class="panel atlas-reader">${
     practice
       ? done
         ? `<div class="eyebrow">Plate complete</div><h2>${parts.length - missed.size} of ${parts.length} on the first try</h2><p>${missed.size ? "Revisit " + [...missed].map((i) => parts[i][0].toLowerCase()).join(", ") + "." : "You identified every structure on this plate."}</p>`
         : `<div class="eyebrow">Identify · ${step + 1} of ${parts.length}</div><h2>What’s marked?</h2><p>${body}</p><div class="part-menu">${parts.map(([name], i) => `<button data-guess="${i}">${name}</button>`).join("")}</div><p role="status"></p><button class="btn primary" data-more hidden>Continue ${icon("ArrowRight", 17)}</button>`
       : `<div class="eyebrow">Structure ${selected + 1} of ${parts.length}</div><h2>${term}</h2><p>${body}</p><div class="part-menu">${parts.map(([name], i) => `<button data-pin="${i}" aria-pressed="${i === selected}">${i + 1}. ${name}</button>`).join("")}</div>`
   }
    <div class="actions"><button class="text-btn" data-atlas-mode>${icon(practice ? "Eye" : "Brain", 18)}${practice ? "Explore labels" : "Test yourself"}</button></div>
    <a class="side-link" href="#lesson/${lesson}">${icon("BookOpen", 17)} ${findLesson(lesson).title} ${icon("ArrowRight", 17)}</a></div>`;
  }
  host.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    let focus = "[data-atlas-mode]";
    if (d.pin !== undefined) {
      const fromMap = b.classList.contains("pin");
      choose(+d.pin);
      focus =
        (fromMap ? ".pin-map" : ".part-menu") +
        ' [data-pin="' +
        selected +
        '"]';
    } else if ("atlasMode" in d) {
      practice = !practice;
      if (practice) {
        order = parts.map((_, i) => i);
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
        step = 0;
        missed.clear();
        choose(order[0]);
        focus = "[data-guess]";
      } else choose(selected);
    } else if ("guess" in d) {
      const correct = +d.guess === selected;
      b.classList.add(correct ? "right" : "wrong");
      host.querySelector('[role="status"]').textContent = correct
        ? "Correct. " + parts[selected][0] + "."
        : "Look at the marked region and try again.";
      if (!correct) {
        missed.add(selected);
        return;
      }
      host
        .querySelectorAll("[data-guess]")
        .forEach((btn) => (btn.disabled = true));
      const next = host.querySelector("[data-more]");
      next.hidden = false;
      next.focus({ preventScroll: true });
      return;
    } else if ("more" in d) {
      if (++step < order.length) {
        choose(order[step]);
        focus = "[data-guess]";
      }
    } else return;
    draw();
    host.querySelector(focus)?.focus({ preventScroll: true });
  };
  draw();
}
