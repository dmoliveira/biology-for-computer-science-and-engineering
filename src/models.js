export const ratio = (s) => 6 / s;
export function feedback(gain, lag) {
  const errors = [8];
  for (let i = 0; i < 16; i++)
    errors.push(errors[i] - gain * errors[Math.max(0, i - lag)]);
  return errors;
}
export function spikes(current, threshold) {
  let v = 0,
    n = 0;
  const data = [0];
  for (let i = 1; i <= 100; i++) {
    v = 0.92 * v + current;
    if (v >= threshold) {
      n++;
      data.push(24);
      v = 0;
    } else data.push(v);
  }
  return { data, n };
}
export function cross(a, b) {
  const pairs = [...a].flatMap((x) =>
    [...b].map((y) => [x, y].sort().join("")),
  );
  return { pairs, frequency: pairs.filter((p) => p === "aa").length / 4 };
}
export function move(points, jump, random = Math.random) {
  return points.map((p) =>
    p.map((v, i) => {
      const bound = i ? 250 : 540;
      const next = v + (random() - 0.5) * jump;
      return next < 0 ? -next : next > bound ? 2 * bound - next : next;
    }),
  );
}
export function rotate([x, y, z], yaw, pitch) {
  const a = (yaw * Math.PI) / 180,
    b = (pitch * Math.PI) / 180;
  const depth = z * Math.cos(a) - x * Math.sin(a);
  return [
    x * Math.cos(a) + z * Math.sin(a),
    y * Math.cos(b) - depth * Math.sin(b),
    y * Math.sin(b) + depth * Math.cos(b),
  ];
}
export const molecules = [
  {
    label: "Water",
    center: "O",
    outer: "H",
    info: "Bent · 104.5° · polar",
    points: [
      [-0.79069, 0.61222, 0],
      [0.79069, 0.61222, 0],
    ],
  },
  {
    label: "Carbon dioxide",
    center: "C",
    outer: "O",
    info: "Linear · 180° · nonpolar",
    points: [
      [-1, 0, 0],
      [1, 0, 0],
    ],
  },
  {
    label: "Methane",
    center: "C",
    outer: "H",
    info: "Tetrahedral · 109.5° · nonpolar",
    points: [
      [1, 1, 1],
      [-1, -1, 1],
      [-1, 1, -1],
      [1, -1, -1],
    ].map((p) => p.map((x) => x / Math.sqrt(3))),
  },
];
export function drift(count, seed, advantage) {
  // Sample with replacement from a weighted pool. Reusing a seed replays the random draws.
  let p = 0.5;
  const series = [p];
  for (let t = 0; t < 40; t++) {
    const q = (p * advantage) / (p * advantage + 1 - p);
    let hits = 0;
    for (let i = 0; i < count; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      hits += Number(seed / 2 ** 32 < q);
    }
    p = hits / count;
    series.push(p);
  }
  return series;
}
export const chain = [
  [0, 0, 0],
  [1, 0, 0],
  [1, 1, 0],
  [1, 1, 1],
  [0, 1, 1],
  [0, 0, 1],
];
export const contacts = (cutoff) =>
  chain.map((a, i) =>
    chain.map(
      (b, j) => i !== j && Math.hypot(...a.map((x, k) => x - b[k])) < cutoff,
    ),
  );
export const sites = [
  [5, 9, 16, 11],
  [7, 12, 20, 12],
  [4, 8, 12, 9],
  [13, 14, 12, 15],
  [9, 14, 23, 13],
];
export function predict(site) {
  const train = sites.filter((_, i) => i !== site);
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const test = sites[site],
    flat = mean(train.flat()),
    seasonal = test.map((_, i) => mean(train.map((row) => row[i])));
  const mae = (p) => mean(test.map((y, i) => Math.abs(p[i] - y)));
  return {
    test,
    seasonal,
    flat,
    baseline: mae(test.map(() => flat)),
    error: mae(seasonal),
  };
}
