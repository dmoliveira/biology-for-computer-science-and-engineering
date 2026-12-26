// These diagrams repeat the data in the accompanying worked examples.
const ink = "#1b483e",
  moss = "#1f7864",
  orange = "#b45529",
  sky = "#417589",
  mist = "#bfdace";
const repeat = (n, draw) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");
const line = (x, y, u, v, c = ink, w = 2) =>
  `<path d="M${x} ${y} L${u} ${v}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const box = (x, y, w, h, c = moss, r = 5) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
const dot = (x, y, r, c = moss) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const label = (x, y, text, c = ink, size = 15) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="DM,sans-serif" font-weight="620" fill="${c}">${text}</text>`;
function arrow(x1, y1, x2, y2, c = moss, w = 2.5) {
  const theta = Math.atan2(y2 - y1, x2 - x1);
  return (
    line(x1, y1, x2, y2, c, w) +
    [-0.48, 0.48]
      .map((a) =>
        line(
          x2,
          y2,
          x2 - Math.cos(theta + a) * 9,
          y2 - Math.sin(theta + a) * 9,
          c,
          w,
        ),
      )
      .join("")
  );
}
const figures = {
  scale: () =>
    box(116, 23, 132, 88, mist) +
    repeat(16, (i) =>
      line(116 + 8.8 * i, 23, 116 + 8.8 * i, 111, "#fff", 1.2),
    ) +
    repeat(11, (i) => line(116, 23 + 8.8 * i, 248, 23 + 8.8 * i, "#fff", 1.2)) +
    label(181, 16, "15 px") +
    label(279, 71, "10 px") +
    line(50, 127, 314, 127, ink, 3) +
    line(50, 122, 50, 132) +
    line(314, 122, 314, 132) +
    label(182, 148, "30 px = 6 mm"),
  rates: () =>
    repeat(
      4,
      (i) =>
        box(42 + i * 70, 28, 65, 82, i === 3 ? "#f0ece0" : "#d8e9de", 4) +
        label(42 + i * 70, 137, i + " s"),
    ) +
    repeat(
      9,
      (i) =>
        line(57 + 22 * i, 86, 57 + 22 * i, 51, ink, 3) +
        dot(57 + 22 * i, 51, 5, i > 5 ? orange : moss),
    ) +
    label(321, 137, "4 s") +
    label(139, 20, "6 events") +
    label(212, 20, "3") +
    label(282, 20, "0") +
    line(42, 109, 321, 109),
  percent: () =>
    line(53, 122, 313, 122) +
    repeat(
      2,
      (j) =>
        repeat(10, (i) =>
          box(
            53 + 26 * i,
            30 + 46 * j,
            22,
            28,
            i < 4 ? moss : j && i === 4 ? orange : "#d9e2d8",
            4,
          ),
        ) + label(22, 49 + j * 46, 40 + 10 * j + "%", ink, 13),
    ) +
    label(182, 145, "One block = 10 percentage points", ink, 14),
  balance: () =>
    box(132, 20, 96, 116, "#d9e6df", 13) +
    box(140, 50, 80, 78, moss, 8) +
    arrow(29, 76, 123, 76, moss, 5) +
    arrow(237, 76, 331, 76, orange, 5) +
    label(73, 60, "+5 L") +
    label(285, 60, "−7 L", orange) +
    label(180, 41, "Start 8 L") +
    label(180, 95, "End 6 L", "white"),
  products: () =>
    line(44, 83, 314, 83, ink, 7) +
    '<path d="M224 88 l-15 25 h30z" fill="#d88a43"/>' +
    arrow(44, 31, 44, 75, moss, 4) +
    arrow(314, 31, 314, 75, orange, 4) +
    label(44, 21, "2 N") +
    label(314, 21, "4 N", orange) +
    line(44, 125, 224, 125, moss) +
    line(224, 125, 314, 125, orange) +
    [44, 224, 314].map((x) => line(x, 120, x, 130)).join("") +
    label(134, 145, "6 cm") +
    label(269, 145, "3 cm", orange),
  powers: () =>
    line(28, 123, 332, 123) +
    [80, 40, 20, 10]
      .map(
        (n, i) =>
          box(
            42 + 78 * i,
            123 - 1.2 * n,
            43,
            n * 1.2,
            i === 3 ? orange : moss,
            3,
          ) +
          label(63 + 78 * i, 116 - 1.2 * n, n) +
          label(63 + 78 * i, 144, 5 * i + " min", ink, 14),
      )
      .join(""),
  counting: () =>
    arrow(72, 70, 160, 33) +
    arrow(72, 84, 160, 123, orange) +
    arrow(201, 33, 289, 70) +
    arrow(201, 123, 289, 84, orange) +
    [
      [50, 77],
      [180, 26],
      [180, 130],
      [310, 77],
    ]
      .map(
        ([x, y], i) =>
          dot(x, y, 20, i === 2 ? orange : moss) +
          label(x, y + 5, "ABCD"[i], "white", 16),
      )
      .join(""),
  sets: () =>
    '<circle cx="134" cy="79" r="66" fill="#87bc9b" opacity=".55"/><circle cx="226" cy="79" r="66" fill="#ecb772" opacity=".55"/>' +
    label(40, 83, "A") +
    label(320, 83, "B") +
    dot(108, 68, 7) +
    dot(133, 96, 7) +
    repeat(3, (i) => dot(180, 55 + 24 * i, 7, ink)) +
    dot(245, 79, 7, orange),
  steps: () =>
    line(30, 125, 328, 125) +
    line(30, 25, 328, 25, orange, 2) +
    label(177, 17, "Steady stock 8", orange, 14) +
    [4, 6, 7, 7.5]
      .map((n, i) => {
        const x = 51 + 85 * i,
          y = 25 + (8 - n) * 17;
        return (
          (i < 3 ? line(x, y, x + 85, 25 + (8 - n) * 8.5, moss, 3) : "") +
          dot(x, y, 6) +
          label(x + 8, y + 22, n) +
          label(x, 144, "Day " + i, ink, 14)
        );
      })
      .join(""),
  averages: () =>
    [4, 4, 4, 8]
      .map(
        (n, i) =>
          box(44 + i * 70, 125 - n * 12, 38, n * 12, i === 3 ? sky : moss, 4) +
          label(63 + i * 70, 118 - n * 12, n + " cm", ink, 13),
      )
      .join("") +
    line(32, 126, 314, 126) +
    label(133, 147, "Tree A") +
    label(273, 147, "Tree B", sky),
  chance: () =>
    arrow(46, 78, 128, 39) +
    arrow(46, 78, 128, 116, orange) +
    arrow(193, 116, 254, 86, moss) +
    arrow(193, 116, 254, 135, orange) +
    dot(40, 78, 8, ink) +
    label(164, 37, "Seen") +
    label(164, 121, "Miss") +
    label(291, 89, "Seen") +
    label(291, 140, "Miss", orange) +
    label(82, 39, "0.6") +
    label(82, 124, "0.4", orange) +
    label(218, 84, "0.6") +
    label(216, 144, "0.4", orange),
  errors: () =>
    repeat(
      3,
      (i) =>
        line(
          35,
          125 - 48 * i,
          321,
          125 - 48 * i,
          i === 1 ? orange : mist,
          i === 1 ? 2.5 : 1.5,
        ) + label(18, 130 - 48 * i, 3 + i * 2),
    ) +
    repeat(
      3,
      (i) =>
        dot(80 + 95 * i, 125 - 48 * i, 7) +
        label(80 + 95 * i, 149, ["+2", "0", "−2"][i]),
    ) +
    arrow(80, 116, 80, 81, sky) +
    arrow(270, 39, 270, 73, sky) +
    label(173, 20, "Prediction = 5", orange, 14),
};
export function mathFigure(id) {
  return `<svg class="math-figure" aria-hidden="true" viewBox="0 0 360 158" xmlns="http://www.w3.org/2000/svg">${figures[id]()}</svg>`;
}
