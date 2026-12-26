import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFile, writeFile } from "node:fs/promises";
// Build install icons from the same original helix as the site header.
const svg = await readFile(
  new URL("../public/icon.svg", import.meta.url),
  "utf8",
);
for (const size of [180, 192, 512]) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fbfaf5";
  ctx.fillRect(0, 0, size, size);
  const d = Math.round(size * 0.78),
    p = (size - d) / 2;
  const icon = await loadImage(
    Buffer.from(
      svg.replace("<svg ", '<svg width="' + d + '" height="' + d + '" '),
    ),
  );
  ctx.drawImage(icon, p, p, d, d);
  const name = size === 180 ? "apple-touch-icon.png" : "icon-" + size + ".png";
  await writeFile(
    new URL("../public/" + name, import.meta.url),
    canvas.toBuffer("image/png"),
  );
}
