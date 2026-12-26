// Render the three short lessons locally. Requires ffmpeg and the published narration tracks.
import { createCanvas } from "@napi-rs/canvas";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { writeFileSync } from "node:fs";
import { films } from "../src/films.js";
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
const time = (t) => "00:00:" + t.toFixed(3).padStart(6, "0");
for (const [i, f] of films.entries()) {
  const path = "public/films/" + f.name;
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
    [walk, scale, selection][i](t);
    ctx.fillStyle = green;
    ctx.fillRect(0, height - 6, (width * t) / f.length, 6);
    if (j === [240, 243, 200][i])
      writeFileSync(path + ".jpg", canvas.toBuffer("image/jpeg", 90));
    if (!proc.stdin.write(canvas.data())) await once(proc.stdin, "drain");
  }
  proc.stdin.end();
  if ((await finished)[0] !== 0) throw Error(f.name);
  console.log(f.name, "rendered");
}
