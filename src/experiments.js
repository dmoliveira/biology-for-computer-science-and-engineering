// Small, deterministic teaching models. Fractions in the controls are percentages.
export function leafExchange(opening, humidity, light) {
  const g = opening / 100,
    water = 10 * g * (1 - humidity / 100);
  const carbon = (12 * (light / 100) * g) / (0.5 + g);
  return { water, carbon, feasible: carbon >= 6 && water <= 4 };
}

export const divisions = ["ABC", "BDE", "CFG", "DHI"];
export function lineage(events, volume = 800) {
  const history = new Map([["A", { volume, parent: null }]]);
  const active = new Set(["A"]);
  for (const event of events) {
    const [parent, a, b] = event;
    if (
      event.length !== 3 ||
      !active.has(parent) ||
      a === b ||
      history.has(a) ||
      history.has(b)
    )
      throw Error("Invalid division");
    active.delete(parent);
    for (const child of [a, b]) {
      history.set(child, { volume: history.get(parent).volume / 2, parent });
      active.add(child);
    }
  }
  return { active: [...active], history };
}

export const intensity = (position, f, phase) =>
  50 + 50 * Math.cos(2 * Math.PI * position * f + (phase * Math.PI) / 180);
export function sampleStrip(f, n, phase) {
  return Array.from({ length: n }, (_, i) => intensity(i / n, f, phase));
}
export function lever(weight, distance, radius, angle) {
  const arm = radius * Math.sin((angle * Math.PI) / 180);
  const torque = (weight * distance) / 100;
  return { arm, torque, force: (weight * distance) / arm };
}
export function diversity(counts) {
  const total = counts.reduce((a, b) => a + b, 0);
  return {
    total,
    richness: counts.filter((n) => n > 0).length,
    score: total
      ? 1 - counts.reduce((sum, n) => sum + (n / total) ** 2, 0)
      : null,
  };
}

const cols = 44,
  rows = 24;
// A known reference contour and a separately rendered noisy observation.
// Each sample is 0.1 mm square on a fictional flat wing.
export function wing(threshold, shade) {
  const pixels = [];
  let tp = 0,
    fp = 0,
    fn = 0;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const u = (x - 2) / (cols - 5),
        h = y - 17 + u * 10;
      const radius =
        7.2 * Math.sin(Math.PI * Math.max(0, Math.min(u, 1))) ** 0.64;
      const inside = u > 0 && u < 1 && Math.abs(h) <= radius;
      const vein =
        Math.abs(h) < 0.65 ||
        Math.abs(h) > radius - 1 ||
        Math.sin(1.5 * x - 0.8 * y) > 0.83;
      const texture =
        Math.sin(85.3 * x + 33.8 * y) * 10 + Math.cos(3.5 * x + 1.8 * y) * 13;
      const value = Math.max(
        0,
        Math.min(
          255,
          Math.round(
            (inside ? (vein ? 60 : 146) : 222) +
              texture -
              (shade * x) / (cols - 1),
          ),
        ),
      );
      const chosen = value < threshold;
      if (inside && chosen) tp++;
      if (!inside && chosen) fp++;
      if (inside && !chosen) fn++;
      pixels.push({ x, y, value, inside, chosen });
    }
  }
  return {
    pixels,
    cols,
    rows,
    tp,
    fp,
    fn,
    area: (tp + fp) / 100,
    precision: tp + fp ? tp / (tp + fp) : null,
    recall: tp / (tp + fn),
  };
}

export const overlap = (a, lengthA, b, lengthB) =>
  Math.max(0, Math.min(a + lengthA, b + lengthB) - Math.max(a, b));
export function routes(pressure, r1, r2, series) {
  const first = pressure / (series ? r1 + r2 : r1);
  const second = series ? first : pressure / r2;
  return { first, second, total: series ? first : first + second };
}
// Every run spans exactly two hours. The step count sets h, never the end time.
export function euler(k, n) {
  const h = 2 / n,
    multiplier = 1 - k * h;
  const values = Array.from({ length: n + 1 }, (_, i) => 8 * multiplier ** i);
  return { h, multiplier, values, exact: 8 * Math.exp(-2 * k) };
}

export const species = ["Adelie", "Chinstrap", "Gentoo"];
export const islands = ["Biscoe", "Dream", "Torgersen"];
export const axes = [
  "Bill length (mm)",
  "Bill depth (mm)",
  "Flipper length (mm)",
  "Body mass (g)",
];
// This upstream snapshot contains no quoted fields. Reject a changed schema.
export function readSurvey(csv) {
  const [head, ...lines] = csv.trim().split(/\r?\n/);
  if (
    head !==
    "species,island,bill_length_mm,bill_depth_mm,flipper_length_mm,body_mass_g,sex,year"
  )
    throw Error("Unknown survey format");
  return lines.map((line, i) => {
    const pieces = line.split(",");
    const s = species.indexOf(pieces[0]),
      island = islands.indexOf(pieces[1]);
    const values = pieces
      .slice(2, 6)
      .map((v) => (v === "NA" ? null : Number(v)));
    const year = Number(pieces[7]);
    if (
      pieces.length !== 8 ||
      s < 0 ||
      island < 0 ||
      values.some((n) => n !== null && (!Number.isFinite(n) || n <= 0)) ||
      ![2007, 2008, 2009].includes(year)
    )
      throw Error("Unexpected survey row");
    return { number: i + 1, s, island, year, values };
  });
}
export function compareSurvey(
  rows,
  x,
  y,
  whichSpecies = 0,
  whichIsland = 0,
  year = 0,
) {
  const selected = rows.filter(
    (r) =>
      (!whichSpecies || r.s === whichSpecies - 1) &&
      (!whichIsland || r.island === whichIsland - 1) &&
      (!year || r.year === 2006 + year),
  );
  const paired = selected.filter(
    (r) => r.values[x] !== null && r.values[y] !== null,
  );
  const n = paired.length;
  const mean = (i) =>
    n ? paired.reduce((sum, r) => sum + r.values[i], 0) / n : null;
  const mx = mean(x),
    my = mean(y);
  let xx = 0,
    xy = 0,
    yy = 0;
  for (const { values: v } of paired) {
    xx += (v[x] - mx) ** 2;
    yy += (v[y] - my) ** 2;
    xy += (v[x] - mx) * (v[y] - my);
  }
  return {
    paired,
    selected: selected.length,
    excluded: selected.length - n,
    mx,
    my,
    correlation:
      xx && yy ? Math.min(1, Math.max(-1, xy / Math.sqrt(xx * yy))) : null,
  };
}

export function randomStream(seed) {
  let x = seed >>> 0;
  return () => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
