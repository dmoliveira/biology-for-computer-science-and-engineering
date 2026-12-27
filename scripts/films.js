// Render the short lessons locally. Requires ffmpeg and the published narration tracks.
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { writeFileSync } from "node:fs";
import { films } from "../src/films.js";
import { clockPeaks, irisThreshold } from "../src/observations.js";
import { datasets } from "./datasets.js";
const width = 960,
  height = 540,
  fps = 24;
const canvas = createCanvas(width, height),
  ctx = canvas.getContext("2d");
const green = "#145647",
  ink = "#143d35",
  paper = "#faf8ee",
  ochre = "#b14d19";
const fraction = (t, start, length) =>
  Math.min(1, Math.max(0, (t - start) / length));
function label(txt, x, y, size, color = ink) {
  ctx.fillStyle = color;
  ctx.font = "bold " + size + "px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(txt, x, y);
}
function disk(x, y, r, c) {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
let seed = 14;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
}
const particles = Array.from({ length: 260 }, () => [
  155 + 105 * random(),
  135 + 100 * random(),
]);
function walk(t) {
  ctx.fillStyle = "#dceddf";
  ctx.fillRect(130, 115, 700, 282);
  for (const p of particles) {
    if (t > 6)
      for (let i = 0; i < 2; i++) {
        const a = i ? 122 : 137,
          b = i ? 390 : 823;
        p[i] += (random() - 0.5) * 44;
        if (p[i] < a) p[i] = 2 * a - p[i];
        if (p[i] > b) p[i] = 2 * b - p[i];
      }
    disk(...p, 5, green + "c0");
  }
  label(
    t < 6 ? "One cluster" : t < 11 ? "Many random steps" : "Diffusion",
    480,
    444,
    28,
    green,
  );
}
function scale(t) {
  const k = 1 + fraction(t, 2.4, 2.8),
    l = k * 99;
  for (const [x, z] of [
    [244, 99],
    [690, l],
  ]) {
    ctx.save();
    ctx.translate(x, 255);
    const project = ([a, b, c]) => [
      (a - 0.45 * c) * z,
      (b + 0.25 * c + 0.13 * a) * z,
    ];
    const points = [
      [-0.5, -0.5, -0.5],
      [0.5, -0.5, -0.5],
      [0.5, 0.5, -0.5],
      [-0.5, 0.5, -0.5],
      [-0.5, -0.5, 0.5],
      [0.5, -0.5, 0.5],
      [0.5, 0.5, 0.5],
      [-0.5, 0.5, 0.5],
    ];
    for (const [indices, color] of [
      [[0, 1, 5, 4], "#99d5bd"],
      [[1, 2, 6, 5], green],
      [[4, 5, 6, 7], "#4a9b81"],
    ]) {
      ctx.beginPath();
      for (const p of indices) ctx.lineTo(...project(points[p]));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = paper;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
  label("Edge × 1", 244, 423, 24);
  label(k === 2 ? "Edge × 2" : "Double each edge", 690, 423, 24);
  if (t > 5.3) label("Area × 4", 451, 202, 25, green);
  if (t > 8.5) label("Volume × 8", 451, 264, 25, ochre);
  if (t > 12) label("Ratio × ½", 451, 326, 25);
}
function moth(x, y, s, light, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.scale(
      sign * (1 - 0.48 * Math.abs(Math.sin(t * 12)) * Math.max(0, 1 - t / 2)),
      1,
    );
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(21, -36, 59, -45, 85, -31);
    ctx.quadraticCurveTo(72, 25, 16, 14);
    ctx.quadraticCurveTo(12, 35, 0, 26);
    ctx.fillStyle = light ? "#f5edda" : "#54473c";
    ctx.fill();
    ctx.strokeStyle = light ? "#b9a78d" : "#3a342f";
    ctx.stroke();
    for (let i = 1; i < 8; i++)
      disk(9 * i, -i * 3 + Math.sin(i) * 4, 2.5, light ? "#a69179" : "#76614b");
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(13, -30);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = "#251e19";
  ctx.fillRect(-4, -14, 8, 44);
  ctx.restore();
}
function selection(t) {
  seed = 14;
  ctx.fillStyle = "#56483c";
  ctx.fillRect(100, 110, 760, 263);
  for (let i = 0; i < 700; i++) {
    ctx.fillStyle = ["#362d274a", "#9e876740", "#3528203b"][i % 3];
    ctx.fillRect(
      100 + 749 * random(),
      110 + 203 * random(),
      10 * random(),
      60 * random(),
    );
  }
  if (t < 16) {
    moth(312, 225 - 210 * (1 - fraction(t, 0.15, 2.8)), 1, false, t);
    if (t > 6) moth(658, 225 - 205 * (1 - fraction(t, 6, 1)), 1, true, t - 6);
    label(t > 6 ? "Which stands out?" : "Find the moth", 480, 428, 27);
  } else {
    const n = Math.floor(fraction(t, 17, 5) * 6);
    for (let i = 0; i < 18; i++)
      moth(
        165 + (i % 6) * 125,
        158 + Math.floor(i / 6) * 83,
        0.57,
        (i * 7) % 18 >= 9 + n,
        3,
      );
    label(
      "Illustrative population   ·   " + (9 + n) + " of 18 dark",
      480,
      428,
      27,
    );
  }
}
function ease(t, s, d) {
  const x = fraction(t, s, d);
  return x * x * (3 - 2 * x);
}
function stroke(x1, y1, x2, y2, w = 3, c = ink) {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}
function box(x, y, w, h, r, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}
function stripe(t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(106, 232);
  ctx.bezierCurveTo(230, 95, 492, 92, 680, 127);
  ctx.bezierCurveTo(860, 158, 916, 244, 766, 267);
  ctx.bezierCurveTo(548, 303, 215, 282, 106, 232);
  ctx.closePath();
  ctx.fillStyle = ink;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = ink;
  ctx.stroke();
  ctx.clip();
  const light = "#f6ca78";
  ctx.fillStyle = light;
  for (let i = 0; i < 8; i++) ctx.fillRect(180 + i * 80, 100, 40, 207);
  ctx.strokeStyle = "rgba(90,115,103,0.5)";
  ctx.lineWidth = 3;
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    ctx.moveTo(104, 232);
    ctx.quadraticCurveTo(360, 180 - 32 * k, 604 + k * 60, 113 + 46 * k);
    ctx.stroke();
  }
  ctx.restore();
  // Insert a second row of samples halfway between the existing sensors.
  const f = ease(t, 17.8, 3.3);
  for (let i = 0; i < 15; i++) {
    const additional = i % 2;
    const x = 200 + 40 * i;
    ctx.save();
    ctx.globalAlpha = additional ? f : ease(t, 3.75 + i * 0.22, 0.55);
    stroke(x, 202, x, 332, 2, "#9d582d");
    disk(x, 202, 13, paper);
    disk(x, 202, 10, ochre);
    disk(x, 202, 5, additional ? ink : light);
    const width = additional ? 32 : 70 - f * 38;
    box(x - width / 2, 326, width, 53, 5, additional ? ink : light);
    ctx.restore();
  }
  label(
    t < 4
      ? "What does the sensor see?"
      : t < 17.8
        ? "One sample per stripe pair"
        : t < 21.4
          ? "Add samples in the gaps"
          : "Half the spacing reveals both bands",
    480,
    435,
    27,
    green,
  );
}
function verticalArrow(x, y, length, color) {
  const target = y + length,
    d = Math.sign(length);
  stroke(x, y, x, target - 10 * d, 8, color);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, target);
  ctx.lineTo(x - 12, target - 16 * d);
  ctx.lineTo(x + 12, target - 16 * d);
  ctx.fill();
}
function lever(t) {
  const position = 30 - 15 * ease(t, 20.6, 3.3),
    load = 10;
  const pivot = 194,
    anchor = pivot + 17 * 6,
    weight = pivot + 17 * position,
    arm = 280;
  const pull = (load * position) / 6;
  // The force-line spacing and arrow lengths use separate consistent scales.
  box(164, 263, 609, 34, 17, "#c9b392");
  box(182, 270, 579, 20, 10, "#f2e2bf");
  disk(pivot, arm, 29, ink);
  disk(pivot, arm, 17, paper);
  disk(pivot, arm, 8, ink);
  ctx.save();
  ctx.globalAlpha = ease(t, 4.2, 0.6);
  label("Pivot", 115, arm + 9, 24);
  ctx.restore();
  box(weight - 34, 218, 68, 45, 8, "#b15124");
  label("10 N", weight, 248, 20, "#fff6de");
  ctx.save();
  ctx.globalAlpha = ease(t, 6.25, 0.55);
  verticalArrow(weight, arm + 18, 3 * load, ochre);
  stroke(pivot, 359, weight, 359, 3, ochre);
  for (const x of [pivot, weight]) stroke(x, 351, x, 367, 3, ochre);
  label(position.toFixed(1) + " cm", (pivot + weight) / 2, 390, 23, ochre);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = ease(t, 11.1, 0.65);
  verticalArrow(anchor, 265, -3 * pull, green);
  label(+pull.toFixed(1) + " N", anchor + 62, 282 - 3 * pull, 25, green);
  stroke(pivot, 207, anchor - 6, 207, 3, green);
  stroke(pivot, 198, pivot, 215, 3, green);
  label("6 cm", 245, 191, 22, green);
  ctx.restore();
  label(
    t < 6.4
      ? "A simplified forearm"
      : t < 11.1
        ? "A load far from the pivot"
        : t < 15.5
          ? "A short muscle moment arm"
          : t < 20.6
            ? "50 N × 6 cm   =   10 N × 30 cm"
            : t < 24.1
              ? "Reduce the load’s moment arm"
              : "25 N × 6 cm   =   10 N × 15 cm",
    480,
    439,
    27,
    green,
  );
}
function fish(x, y, striped, phase) {
  ctx.save();
  ctx.translate(x + Math.sin(phase * 0.6) * 7, y + Math.cos(phase) * 5);
  ctx.rotate(0.065 * Math.sin(phase));
  const fill = striped ? "#ca531d" : "#096452";
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-31, -12 + Math.sin(phase * 4) * 3);
  ctx.lineTo(-31, 12 + Math.sin(phase * 4) * 3);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1, 0, striped ? 19 : 23, striped ? 17 : 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  if (striped)
    for (const xp of [-9, 3]) stroke(xp, -20, xp - 4, 20, 5, "#fee2a4");
  else stroke(-21, 4, 24, 5, 3, "#67a990");
  ctx.restore();
  disk(12, -3.5, 4, paper);
  disk(13, -3.5, 2.4, ink);
  ctx.restore();
}
function reef(t) {
  for (let j = 0; j < 2; j++) {
    const x = 51 + 438 * j,
      mid = x + 210;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, 119, 420, 230, 23);
    ctx.fillStyle = "#D9EDE8";
    ctx.fill();
    ctx.clip();
    for (let i = 0; i < 26; i++) {
      const xx = x + 11 + i * 16,
        y = 355 - 16 * (2 + Math.sin(i * 6.8));
      stroke(xx, 358, xx + 3 * Math.sin(t * 1.1 + i), y, 7, "#89bca8");
      stroke(xx, y + 15, xx - 7, y + 8, 5, "#89bca8");
      disk(
        xx + Math.cos(t + i) * 4,
        124 + ((i * 31 + 200 - ((8 * t) % 200)) % 200),
        2.4,
        "#fcfff9",
      );
    }
    for (let i = 0; i < 10; i++) {
      const cx = x + 54 + 79 * (i % 5),
        cy = 181 + 79 * Math.floor(i / 5),
        rare = j === 0 ? i === 7 : i % 2 === 1;
      fish(cx, cy, rare, t * 1.7 + i * 2.4 + j);
    }
    ctx.restore();
    const selected =
      (t > 8.5 && t < 12.45 && j === 0) ||
      (t > 12.55 && t < 16.65 && j === 1) ||
      (t > 26.6 && j === 1);
    if (selected) {
      ctx.strokeStyle = green;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(x, 119, 420, 230, 23);
      ctx.stroke();
    }
    label(
      t < 8.45
        ? "10 fish"
        : t > 26.55
          ? j
            ? "50% different"
            : "18% different"
          : j
            ? "5 plain   +   5 striped"
            : "9 plain   +   1 striped",
      mid,
      391,
      24,
      selected ? green : ink,
    );
  }
  label(
    t < 8.45
      ? "Two species in each patch"
      : t < 16.8
        ? "Same richness, different proportions"
        : t < 26.6
          ? "Draw twice with replacement"
          : "More even abundances, fewer matches",
    480,
    441,
    25,
    green,
  );
}

// These two short films share the lab calculations and the checked-in field data.
// Keep the lower band clear for captions.
const peaks = clockPeaks(23, 6, 7);
const peakTimes = [0, 9.3, 11.3, 12.4, 13.8, 15.4, 18, 22.5];

function leaf(t) {
  ctx.save();
  ctx.translate(142, 343);
  ctx.rotate(-0.3 - 0.45 * ease(t, 0, 3.3));
  ctx.fillStyle = "#6cae7b";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(23, -116, 121, -115, 233, -55);
  ctx.bezierCurveTo(166, 57, 67, 60, 0, 0);
  ctx.fill();
  ctx.fillStyle = "#32775c";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(63, -22, 122, -37, 233, -55);
  ctx.bezierCurveTo(166, 57, 67, 60, 0, 0);
  ctx.fill();
  stroke(0, 0, 228, -54, 4, "#e4f2c9");
  for (let i = 1; i <= 5; i++) {
    const x = i * 34,
      y = (-x * 54) / 228;
    const span = 53 - Math.abs(3 - i) * 10;
    stroke(x, y, x + 22, y - span, 2, "#e4f2c9");
    stroke(x, y, x + 38, y + span, 2, "#e4f2c9");
  }
  ctx.restore();
  stroke(142, 343, 112, 394, 8, green);
  const tip = t < 4.8 ? "Leaf movement" : "23 hours between peaks";
  label(tip, 292, 414, 25, green);
}

function timeDial(t, cycle) {
  const current = peaks[cycle];
  const x = 696,
    y = 244,
    radius = 123;
  const start = Math.max(0, cycle - 1);
  const angle = (hour) => (hour / 24 - 0.25) * Math.PI * 2;
  const selected = 6 - start - (cycle ? ease(t, peakTimes[cycle], 0.5) : 0);
  disk(x, y, radius + 4, green);
  disk(x, y, radius, "#ecf4e8");
  for (let hour = 0; hour < 24; hour++) {
    const a = angle(hour);
    const outer = radius - 7;
    const inner = outer - (hour % 6 ? 7 : 16);
    const dx = Math.cos(a),
      dy = Math.sin(a);
    stroke(
      x + dx * inner,
      y + dy * inner,
      x + dx * outer,
      y + dy * outer,
      hour % 6 ? 2 : 4,
      green,
    );
    if (hour % 6 === 0)
      label(String(hour).padStart(2, "0"), x + dx * 88, y + dy * 88 + 6, 18);
  }
  // A fixed reference marks the first peak. The pointer moves one hour per cycle.
  disk(x + radius, y, 8, "#ccae66");
  const a = angle(selected);
  stroke(x, y, x + Math.cos(a) * 69, y + Math.sin(a) * 69, 6, ochre);
  disk(x, y, 8, ochre);
  const clock = String(current.local).padStart(2, "0") + ":00";
  label("Day " + current.day + "   ·   " + clock, x, 408, 30, ochre);
  label(current.elapsed + " hours elapsed", x, 441, 21, green);
}

function driftclock(t) {
  const cycle = peakTimes.filter((time) => t >= time).length - 1;
  if (cycle === 0) leaf(t);
  else {
    box(70, 112, 430, 328, 17, "#edf4e8");
    for (const [x, title] of [
      [136, "Day"],
      [262, "Peak"],
      [411, "Elapsed"],
    ])
      label(title, x, 146, 20, green);
    peaks.slice(0, cycle + 1).forEach((p, i) => {
      const y = 182 + i * 34;
      const active = cycle === i;
      if (active) box(84, y - 24, 402, 32, 7, "#f7e2bb");
      const c = active ? ochre : ink;
      label(p.day, 136, y, 21, c);
      label(String(p.local).padStart(2, "0") + ":00", 262, y, 21, c);
      label(p.elapsed + " h", 411, y, 21, c);
    });
    if (cycle === 7) {
      stroke(94, 380, 94, 419, 3, ochre);
      disk(94, 380, 4, ochre);
      disk(94, 419, 4, ochre);
    }
  }
  timeDial(t, cycle);
}

const irisRows = irisThreshold(datasets.iris, 2, 5, 2);
const irisStrict = irisThreshold(datasets.iris, 2, 5.5, 2);
const flower =
  process.argv.length === 2 || process.argv.includes("iris")
    ? await loadImage("public/art/23.webp")
    : null;

function iris(t) {
  if (t < 4.1) {
    const scale = 1 + ease(t, 0, 4) * 0.05;
    ctx.save();
    ctx.translate(240, 264);
    ctx.scale(scale, scale);
    ctx.drawImage(flower, -188, -136, 376, 272);
    ctx.restore();
    label("150 flowers", 676, 234, 46, green);
    label("Three species", 676, 284, 32);
    label("One measurement per flower", 676, 340, 23, ochre);
    label("Iris · R. A. Fisher (1936) · UCI · CC BY 4.0", 676, 390, 18, green);
    return;
  }
  const selected = t >= 25.2 ? irisStrict : irisRows;
  const x = (cm) => 174 + cm * 92;
  const cutoff = 5 + 0.5 * ease(t, 22.4, 2.8);
  const visible = t >= 13.3;
  const target = "#644590";
  const base = "#246e58";
  const points = selected.groups;
  label("Petal length (cm)", 492, 121, 21, green);
  for (let i = 0; i <= 7; i++) {
    stroke(x(i), 132, x(i), 355, 1.3, "#bfcdc1");
    label(i, x(i), 379, 20);
  }
  if (visible) {
    const edge = x(cutoff) - 4.6;
    ctx.fillStyle = "#f3e4c7";
    ctx.fillRect(edge, 133, x(7) - edge, 220);
    ctx.save();
    ctx.setLineDash([7, 5]);
    stroke(edge, 131, edge, 353, 3, ochre);
    ctx.restore();
    label("≥ " + cutoff.toFixed(1) + " cm", edge + 77, 120, 20, ochre);
  }
  points.forEach((g, index) => {
    const y = 191 + index * 78;
    const focus = index === 2 && t >= 8.3;
    label(g.species, 92, y - 15, 21, focus ? target : ink);
    label(
      focus ? "Target · 50" : "50 flowers",
      92,
      y + 8,
      17,
      focus ? target : green,
    );
    stroke(x(0), y + 5, x(7), y + 5, 1.5, "#bccbbe");
    const n = new Map();
    g.values.forEach((v, i) => {
      const tier = n.get(v) || 0;
      n.set(v, tier + 1);
      const shown = ease(t, 4.05 + i * 0.025 + index * 0.26, 0.65);
      if (!shown) return;
      const classified = visible && v >= cutoff;
      const color = classified ? (focus ? target : ochre) : base;
      disk(x(v), y - tier * 4.6, 3.55 * shown, color);
    });
  });
  if (t < 8.3) label("One dot per measured flower", 480, 423, 25, green);
  else if (!visible)
    label("Can length separate all 50 target flowers?", 480, 423, 25, target);
  else if (t < 22.5 || t >= 25.2) {
    const hits = selected.hits,
      misses = selected.misses,
      alarms = selected.falseAlarms;
    label(hits + " hits", 210, 423, 26, target);
    label(misses + " misses", 473, 423, 26, green);
    label(alarms + " false alarms", 743, 423, 26, ochre);
  } else label("Move the cutoff to the right", 480, 423, 24, ochre);
}

const scenes = {
  diffusion: [walk, 240],
  scale: [scale, 243],
  selection: [selection, 200],
  stripe: [stripe, 540],
  lever: [lever, 415],
  reef: [reef, 350],
  driftclock: [driftclock, 564],
  iris: [iris, 441],
};

const time = (t) => "00:00:" + t.toFixed(3).padStart(6, "0");
for (const [i, f] of films.entries()) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(f.name))
    continue;
  const path = "public/films/" + f.name;
  const [scene, poster] = scenes[f.name];
  writeFileSync(
    path + ".vtt",
    "WEBVTT\n\n" +
      f.cues
        .map(([a, b, line]) => time(a) + " --> " + time(b) + "\n" + line + "\n")
        .join("\n"),
  );
  const proc = spawn(
    "ffmpeg",
    [
      "-v",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      width + "x" + height,
      "-r",
      String(fps),
      "-i",
      "-",
      "-i",
      path + ".mp3",
      "-c:v",
      "libx264",
      "-threads",
      "3",
      "-preset",
      "fast",
      "-crf",
      "22",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-c:a",
      "aac",
      path + ".mp4",
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const finished = once(proc, "exit");
  for (let j = 0; j < f.length * fps; j++) {
    const t = j / fps;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, width, height);
    label(
      "LIFESTACK     /     FIELD NOTES     0" + (i + 1),
      480,
      36,
      16,
      green,
    );
    label(f.title, 480, 85, 38);
    scene(t);
    ctx.fillStyle = green;
    ctx.fillRect(0, height - 6, (width * t) / f.length, 6);
    if (j === poster)
      writeFileSync(path + ".jpg", canvas.toBuffer("image/jpeg", 90));
    if (!proc.stdin.write(canvas.data())) await once(proc.stdin, "drain");
  }
  proc.stdin.end();
  if ((await finished)[0] !== 0) throw Error(f.name);
  console.log(f.name, "rendered");
}
