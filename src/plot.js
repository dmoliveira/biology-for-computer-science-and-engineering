const ink = "#173f36",
  green = "#126b59",
  amber = "#aa4617",
  blue = "#315d96",
  gold = "#f6bf65",
  pale = "#d5e8da",
  grid = "#b7cfc6";
const round = (v, places = 2) => (v === null ? "—" : Number(v.toFixed(places)));
const pct = (v) => (v === null ? "—" : round(100 * v, 1) + "%");
const range = (n, draw) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
const rect = (x, y, w, h, c, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const dot = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line = (x, y, u, v, c = ink, w = 2, dash = "") =>
  `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash || "none"}" stroke-linecap="round"/>`;
const txt = (x, y, t, size = 16, c = ink, anchor = "middle") =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="600" fill="${c}">${t}</text>`;
const path = (points, c = green, w = 3) =>
  `<polyline points="${points.join(" ")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
const points = (n, make) => Array.from({ length: n }, (_, i) => make(i));

export {
  ink,
  green,
  amber,
  blue,
  gold,
  pale,
  grid,
  round,
  pct,
  range,
  rect,
  dot,
  line,
  txt,
  path,
  points,
};
