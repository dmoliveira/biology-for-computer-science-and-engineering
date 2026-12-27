import { mkdtemp, mkdir, readFile, rename, rm } from "node:fs/promises";
import { resolve, join } from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { datasets } from "./datasets.js";
import { labs } from "../src/labs.js";
import { findLesson } from "../src/study.js";
import { replay } from "../src/trials.js";
import { courseURL } from "../src/workbook.js";
import {
  workshops,
  workshopIds,
  workshopFields,
  workshopPair,
  workshopLink,
  bookRoot,
  studentBook,
  teachingBook,
} from "../src/workshop-data.js";

// Run at repository root. The books use only the published course data.
// Render the same SVG as the lab, including graphs with a seeded history.

const font = await readFile(
  "node_modules/@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2",
  "base64",
);
const scratch = resolve(".work/tmp/pdfs");
await mkdir(scratch, { recursive: true });
const tmp = await mkdtemp(join(scratch, "classroom-"));
const output = resolve("public", bookRoot);
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 560, height: 270 },
    deviceScaleFactor: 2,
  });
  await page.setContent(
    `<meta charset="UTF-8"><style>@font-face{font-family:DM;src:url(data:font/woff2;base64,${font});font-weight:100 1000}body{margin:0;background:#f6f7ee;font:16px DM,sans-serif}svg{display:block;width:560px;height:270px}</style><svg viewBox="0 0 560 270"></svg>`,
  );
  await page.evaluate(async () => {
    await document.fonts.load("600 16px DM");
    await document.fonts.ready;
  });
  const items = [];
  for (const id of workshopIds) {
    const w = workshops[id],
      l = labs[id],
      runs = [];
    for (const [i, t] of workshopPair(id).entries()) {
      const [graphic, summary] = replay(id, t, datasets[id]);
      await page
        .locator("svg")
        .first()
        .evaluate((e, str) => {
          e.innerHTML = str;
        }, graphic);
      const file = join(tmp, id + i + ".png");
      await page.screenshot({ path: file });
      runs.push({
        image: file,
        summary,
        href: courseURL + workshopLink(id, t),
      });
    }
    items.push({
      ...w,
      id,
      runs,
      number: items.length + 1,
      labTitle: l.title,
      lessonTitle: findLesson(w.lesson).title,
      settings: workshopFields(id),
    });
  }
  // Typeset the cover slots at print resolution. Embedding unbounded
  // full-size images as uncompressed RGB dominates the two offline books.
  const covers = [];
  for (const asset of ["cell", "leaf"]) {
    const bytes = await readFile("public/art/" + asset + ".webp", "base64");
    await page.setContent(
      `<style>body{margin:0;background:white}img{display:block;width:365px}</style><img alt="" src="data:image/webp;base64,${bytes}">`,
    );
    await page.locator("img").evaluate((i) => i.decode());
    const path = join(tmp, asset + ".jpg");
    await page.locator("img").screenshot({ path, type: "jpeg", quality: 94 });
    covers.push(path);
  }
  const targets = [studentBook, teachingBook].map((p) => resolve("public", p));
  const paths = targets.map((_, i) => join(tmp, "edition-" + i + ".pdf"));
  execFileSync(process.env.PYTHON || "python3", ["scripts/books.py"], {
    input: JSON.stringify({ covers, paths, courseURL, items }),
    stdio: ["pipe", "inherit", "inherit"],
  });
  for (const [i, path] of paths.entries()) await rename(path, targets[i]);
} finally {
  await browser.close();
  // This path is a new process-specific directory owned by this build.
  await rm(tmp, { recursive: true, force: true });
}
