import {
  leafExchange,
  divisions,
  lineage,
  intensity,
  sampleStrip,
  lever,
  diversity,
  wing,
  overlap,
  routes,
  euler,
  species,
  islands,
  axes,
  readSurvey,
  compareSurvey,
} from "./experiments.js";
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
const arrow = (x, y, a, b, c, w = 4) => {
  const t = Math.atan2(b - y, a - x);
  return (
    line(x, y, a, b, c, w) +
    [-0.47, 0.47]
      .map((d) =>
        line(a, b, a - 12 * Math.cos(t + d), b - 12 * Math.sin(t + d), c, w),
      )
      .join("")
  );
};
const leaf = {
  title: "Leaf exchange",
  art: 13,
  mode: "2D",
  intro:
    "Can this leaf gain at least 6 carbon units without losing more than 4 water units? Try a dry day at full light. The dashed marks show the two limits. The drawing looks down on a pore between two guard cells.",
  fields: [
    ["Pore opening (%)", 0, 100, 50, 5],
    ["Humidity (%)", 0, 100, 25, 5],
    ["Light (%)", 0, 100, 100, 5],
  ],
  draw([opening, humidity, light]) {
    const { carbon, water, feasible } = leafExchange(opening, humidity, light);
    let svg = txt(110, 30, "Guard cells", 17);
    for (const side of [-1, 1]) {
      svg +=
        `<g transform="translate(110 134) scale(${side} 1)"><path d="M4 -80 C112 -97 112 97 4 80 Q${opening * 0.83 + 4} 0 4 -80Z" fill="#9cc792" stroke="${green}" stroke-width="3"/>` +
        [-49, -23, 2, 30, 55]
          .map((y, i) => dot(50 + Math.sin(i * 0.8) * 16, y, 6, green))
          .join("") +
        "</g>";
    }
    svg += txt(110, 251, opening + "% open", 18);
    for (const [i, name, value, limit, color] of [
      [0, "Carbon gained", carbon, 6, green],
      [1, "Water lost", water, 4, blue],
    ]) {
      const y = 83 + i * 95;
      svg +=
        txt(230, y - 20, name, 17, ink, "start") +
        txt(524, y - 20, round(value), 18, color, "end") +
        rect(230, y, 294, 27, pale, 6) +
        rect(230, y, value * 29.4, 27, color, 5) +
        line(
          230 + limit * 29.4,
          y - 6,
          230 + limit * 29.4,
          y + 33,
          ink,
          2,
          "4 4",
        );
    }
    return [
      svg,
      `Carbon ${round(carbon)} · Water ${round(water)} · ${feasible ? "Both goals met" : "Outside the budget"}`,
      [
        ["Quantity", "Model units", "Goal"],
        ["Carbon gain", round(carbon), "At least 6"],
        ["Water loss", round(water), "At most 4"],
      ],
    ];
  },
  answer:
    "For opening g, light L and humidity H as fractions, carbon gain is 12Lg/(0.5 + g) and water loss is 10g(1 − H). Half opening, full light and 25% humidity give 6 and 3.75 units. At half light the carbon target is unreachable. These illustrative curves omit wind, temperature and water storage.",
};
const tree = {
  title: "Cell lineages",
  art: 14,
  mode: "2D",
  intro:
    "Follow one cell through four individual divisions. Large green circles are current cells. Trace E and I back to their most recent common ancestor. What happens to the total volume as the cell count increases?",
  fields: [
    ["Divisions", 0, 4, 3, 1],
    ["Starting volume", 80, 1600, 800, 80],
  ],
  draw([n, volume]) {
    const { active, history } = lineage(divisions.slice(0, n), volume);
    const pos = {
      A: [280, 30],
      B: [167, 96],
      C: [410, 96],
      D: [95, 163],
      E: [228, 163],
      F: [355, 163],
      G: [470, 163],
      H: [45, 228],
      I: [143, 228],
    };
    let edges = "",
      marks = "";
    const table = [["Cell", "Parent", "Volume", "State"]];
    for (const [id, v] of history) {
      const [x, y] = pos[id],
        live = active.includes(id);
      if (v.parent) edges += line(...pos[v.parent], x, y, "#80a996", 4);
      marks +=
        dot(x, y, live ? 21 : 17, live ? green : grid) +
        txt(x, y + 6, id, 17, live ? "white" : ink);
      table.push([id, v.parent || "—", v.volume, live ? "Present" : "Divided"]);
    }
    return [
      edges + marks,
      `${active.length} present · ${history.size} recorded · Total volume ${active.reduce((sum, id) => sum + history.get(id).volume, 0)}`,
      table,
    ];
  },
  answer:
    "A divides into B and C. B divides into D and E. C divides into F and G. D divides into H and I. E and I share ancestor B. The daughters share their parent’s volume equally. This model omits growth, loss and changes in spatial position.",
};
const sampling = {
  title: "Sampling and stripes",
  art: 15,
  mode: "2D",
  intro:
    "The curve shows true brightness across a repeating strip. The dots and the lower tiles are observations. Can a striped pattern look uniform? Try four cycles and four sensors, then eight sensors with the phase at 90°.",
  fields: [
    ["Pattern cycles", 0, 12, 4, 1],
    ["Sensors", 2, 32, 4, 1],
    ["Phase (°)", 0, 360, 0, 15],
  ],
  draw([f, n, phase]) {
    const values = sampleStrip(f, n, phase),
      shade = (v) => `hsl(169,45%,${16 + v * 0.76}%)`;
    let svg =
      txt(26, 21, "Scene", 15, ink, "start") +
      range(252, (i) =>
        rect(28 + 2 * i, 31, 2.2, 46, shade(intensity(i / 252, f, phase))),
      );
    svg += path(
      points(505, (i) => [28 + i, 165 - intensity(i / 504, f, phase) * 0.68]),
    );
    svg +=
      txt(26, 200, "Samples", 15, ink, "start") +
      range(n, (i) => {
        const x = 28 + (504 * i) / n,
          y = 165 - values[i] * 0.68;
        return (
          line(x, y, x, 177, amber, 1.5, "3 4") +
          dot(x, y, 6, amber) +
          dot(x, y, 2.2, "white") +
          rect(x, 209, 504 / n - 1, 36, shade(values[i]), 2)
        );
      });
    const span = round(Math.max(...values) - Math.min(...values));
    return [
      svg,
      `${n} samples · Intensity range ${span} of 100${span === 0 ? " · Uniform readings" : ""}`,
      [
        ["Sensor", "Location (%)", "Intensity"],
        ...values.map((v, i) => [i + 1, round((100 * i) / n), round(v)]),
      ],
    ];
  },
  answer:
    "Intensity is 50 + 50 cos(2πfx + φ) for position x from 0 to just below 1 and phase φ in radians. Four sensors across four cycles sample one phase. Eight sensors can still miss the variation at 90°. More than two samples per cycle avoids this alias for a single ideal sinusoid. Real receptors collect light over an area.",
};
const joint = {
  title: "Joint mechanics",
  art: 16,
  mode: "2D",
  intro:
    "Balance a horizontal lever at rest. The arrow directions show the muscle pull and load. Change the angle between muscle and lever while the attachment stays put. Which angle requires the smallest pull?",
  fields: [
    ["Load (N)", 2, 30, 10, 1],
    ["Load distance (cm)", 15, 40, 30, 1],
    ["Attachment radius (cm)", 3, 12, 6, 1],
    ["Pull angle (°)", 15, 90, 90, 5],
  ],
  draw([weight, d, r, a]) {
    const { arm, torque, force } = lever(weight, d, r, a);
    const x = 58,
      anchor = x + r * 11,
      load = x + d * 11,
      t = (a * Math.PI) / 180;
    const ax = anchor + 113 * Math.cos(t),
      ay = 154 - 113 * Math.sin(t);
    const nx = x + 11 * r * Math.sin(t) ** 2,
      ny = 154 - 11 * r * Math.sin(t) * Math.cos(t);
    let svg =
      rect(x, 145, 454, 18, "#cfb590", 9) +
      dot(x, 154, 15, ink) +
      dot(x, 154, 7, "white") +
      line(nx, ny, anchor, 154, green, 2, "5 5") +
      line(x, 154, nx, ny, amber, 4, "4 4") +
      arrow(anchor, 154, ax, ay, green) +
      dot(anchor, 154, 6, green) +
      txt(ax, ay - 15, round(force, 1) + " N", 18, green) +
      arrow(load, 155, load, 219, amber) +
      txt(load, 247, weight + " N", 18, amber) +
      txt(58, 199, "Pivot", 16) +
      txt(433, 35, "Moment arm", 16) +
      txt(433, 62, round(arm) + " cm", 21, amber);
    return [
      svg,
      `Torque ${round(torque)} N·m · Balancing force ${round(force, 1)} N`,
      [
        ["Quantity", "Value"],
        ["Load torque", round(torque) + " N·m"],
        ["Muscle moment arm", round(arm, 3) + " cm"],
        ["Muscle force", round(force, 2) + " N"],
      ],
    ];
  },
  answer:
    "The perpendicular arm is radius × sin(angle). Muscle force equals load × load distance divided by that arm. At 90° the arm is longest. Reducing the angle to 30° doubles the force. The drawing omits limb weight and the pivot reaction. Arrows show direction only.",
};
const community = {
  title: "Community diversity",
  art: 17,
  mode: "2D",
  intro:
    "Enter counts for four imaginary reef species. Predict how evenness changes as one species dominates. Bars show counts. Can two samples share a diversity score but have no species in common?",
  fields: ["A", "B", "C", "D"].map((id, i) => [
    "Species " + id,
    0,
    20,
    [9, 1, 0, 0][i],
    1,
  ]),
  draw(counts) {
    const { richness, total, score } = diversity(counts);
    const colors = [green, amber, blue, "#733f78"];
    let svg = range(
      4,
      (i) =>
        txt(35, 51 + i * 60, "ABCD"[i], 20) +
        rect(70, 28 + i * 60, 400, 28, pale, 4) +
        rect(70, 28 + i * 60, counts[i] * 20, 28, colors[i], 4) +
        txt(511, 50 + i * 60, counts[i], 20),
    );
    return [
      svg,
      `${total} fish · Richness ${richness} · Different species on two draws: ${score === null ? "no sample" : pct(score)}`,
      [
        ["Species", "Count", "Share"],
        ...counts.map((v, i) => ["ABCD"[i], v, total ? pct(v / total) : "—"]),
      ],
    ];
  },
  answer:
    "For two independent draws with replacement, the probability of different species is 1 − Σpᵢ². The 9 to 1 split gives 18%, while a 5 to 5 split gives 50%. Both have richness two. Switching both species can leave the score unchanged. At zero total the proportions are undefined.",
};
const segment = {
  title: "Wing segmentation",
  art: 18,
  mode: "2D",
  intro:
    "The left grid is a simulated gray image of a wing. Compare a dark-pixel mask with its known outline on the right. In the error view, orange means extra pixels, blue means missed wing and green means a match on the wing. Each pixel spans 0.1 mm on each side.",
  fields: [
    ["Dark below", 0, 255, 150, 1],
    ["Shadow strength", 0, 100, 35, 5],
    ["Right image", ["Errors", "Predicted mask", "Reference mask"]],
  ],
  draw([threshold, shadow, mode]) {
    const { pixels, tp, fp, fn, area, precision, recall, cols } = wing(
      threshold,
      shadow,
    );
    // Group same-color pixels in SVG paths to keep updates small.
    const colors = new Map();
    function pixel(x, y, color) {
      colors.set(
        color,
        (colors.get(color) || "") + "M" + x + " " + y + "h1v1h-1z",
      );
    }
    for (const { x, y, value: v, inside, chosen } of pixels) {
      pixel(x, y, `rgb(${v},${v},${v})`);
      const color =
        mode === 0
          ? inside
            ? chosen
              ? green
              : blue
            : chosen
              ? amber
              : "#edeee6"
          : (mode === 1 ? chosen : inside)
            ? ink
            : "#edeee6";
      pixel(x + cols + 3, y, color);
    }
    const images = `<g transform="translate(7 60) scale(6)" shape-rendering="crispEdges">${[...colors].map(([c, d]) => `<path fill="${c}" d="${d}"/>`).join("")}</g>`;
    let svg =
      txt(140, 38, "Observation", 17) +
      txt(420, 38, segment.fields[2][1][mode], 17) +
      images;
    svg +=
      line(17, 221, 77, 221, ink, 4) + txt(89, 227, "1 mm", 15, ink, "start");
    if (mode === 0)
      svg +=
        txt(230, 243, "Hit " + tp, 15, green) +
        txt(350, 243, "Extra " + fp, 15, amber) +
        txt(475, 243, "Miss " + fn, 15, blue);
    return [
      svg,
      `Area ${round(area)} mm² · Precision ${pct(precision)} · Recall ${pct(recall)}`,
      [
        ["Pixel class", "Count"],
        ["True positives", tp],
        ["False positives", fp],
        ["False negatives", fn],
        ["True negatives", pixels.length - tp - fp - fn],
        ["Predicted wing", tp + fp],
        ["Reference wing", tp + fn],
      ],
    ];
  },
  answer:
    "The reference outline covers 406 pixels, or 4.06 mm². Without the shadow a threshold of 170 separates the regions. Increasing the shadow makes background pixels look like the wing. Precision is undefined if no pixels are selected. An accurate area alone can hide missed and extra pixels that cancel.",
};
const seasons = {
  title: "Seasonal overlap",
  art: 9,
  mode: "2D",
  intro:
    "Compare dates for flower availability and insect activity. A bar includes its starting day and ends just before the day at its right edge. How far can the insect season move before the overlap disappears?",
  fields: [
    ["Flower start", 1, 40, 8, 1],
    ["Flower duration", 1, 20, 12, 1],
    ["Insect start", 1, 40, 15, 1],
    ["Insect duration", 1, 20, 9, 1],
  ],
  draw([a, l, b, h]) {
    const days = overlap(a, l, b, h),
      left = Math.max(a, b);
    const data = [
      ["Flowers", a, l, green],
      ["Insects", b, h, amber],
      ["Shared", left, days, blue],
    ];
    let svg = range(
      7,
      (i) =>
        line(110 + i * 68, 20, 110 + i * 68, 221, grid, 1) +
        txt(110 + i * 68, 248, i * 10, 16),
    );
    data.forEach(([name, start, length, color], i) => {
      svg +=
        txt(95, 60 + i * 69, name, 17, ink, "end") +
        rect(110 + start * 6.8, 37 + i * 69, length * 6.8, 31, color, 5);
    });
    return [
      svg,
      `${days} shared days · ${pct(days / l)} of the flowering period`,
      [
        ["Activity", "Start", "End excluded", "Days"],
        ...data.map(([s, i, n]) => [s, n ? i : "—", n ? i + n : "—", n]),
      ],
    ];
  },
  answer:
    "Use the later start and the earlier end. Negative differences give zero shared days. These bars ignore how many insects or flowers were present and whether their habitats overlapped.",
};
const circulation = {
  title: "Parallel circulation",
  art: 7,
  mode: "2D",
  intro:
    "Drive flow through two ideal resistances with the same overall pressure difference. Compare series and parallel paths. Line width encodes flow on a square-root scale. All quantities use consistent model units.",
  fields: [
    ["Pressure drop", 1, 24, 12, 1],
    ["Resistance A", 1, 12, 3, 1],
    ["Resistance B", 1, 12, 3, 1],
    ["Layout", ["Parallel", "Series"]],
  ],
  draw([p, r1, r2, series]) {
    const { first, second, total } = routes(p, r1, r2, series);
    const flow = (x, y, a, b, q) =>
      line(x, y, a, b, green, 2 + Math.sqrt(q) * 3);
    let svg = txt(58, 108, "High", 16) + txt(504, 108, "Low", 16);
    if (series) {
      svg += flow(50, 135, 505, 135, first);
      for (const [x, r, name] of [
        [195, r1, "A"],
        [365, r2, "B"],
      ]) {
        svg +=
          rect(x - 51, 113, 102, 44, ink, 12) +
          txt(x, 141, name + " = " + r, 17, "white") +
          txt(x, 192, "Drop " + round(first * r), 16);
      }
    } else {
      svg += flow(50, 135, 135, 135, total) + flow(425, 135, 505, 135, total);
      for (const [y, r, q, name] of [
        [68, r1, first, "A"],
        [202, r2, second, "B"],
      ]) {
        svg +=
          flow(135, 135, 135, y, q) +
          flow(135, y, 425, y, q) +
          flow(425, y, 425, 135, q);
        svg +=
          rect(229, y - 21, 102, 42, ink, 12) +
          txt(280, y + 6, name + " = " + r, 17, "white") +
          txt(280, y + (y < 130 ? -32 : 44), "Flow " + round(q), 16);
      }
    }
    svg += dot(50, 135, 13, amber) + dot(505, 135, 13, blue);
    return [
      svg,
      `Total flow ${round(total)} · Effective resistance ${round(p / total)}`,
      [
        ["Path", "Resistance", "Pressure drop", "Flow"],
        ["A", r1, round(first * r1), round(first)],
        ["B", r2, round(second * r2), round(second)],
        ["Overall", round(p / total), p, round(total)],
      ],
    ];
  },
  answer:
    "In series, resistances add and both paths carry the same flow. In parallel each sees the full pressure drop, so their flows add. Real blood vessels have elastic walls, changing diameters and pulsatile flow. This circuit is a steady approximation.",
};
const stability = {
  title: "Numerical stability",
  art: 11,
  mode: "2D",
  intro:
    "An initial store of 8 units loses a fixed fraction per hour in continuous time. Compare the exact exponential curve in green with orange Euler steps over two hours. Can a numerical estimate become negative while the continuous solution stays positive?",
  fields: [
    ["Loss rate per hour", 0.25, 4, 2, 0.25],
    ["Steps in two hours", 2, 32, 3, 1],
  ],
  draw([k, n]) {
    const { h, multiplier, values, exact } = euler(k, n);
    const lo = Math.min(0, ...values),
      hi = Math.max(...values);
    const scale = (v) => 216 - ((v - lo) * 181) / (hi - lo);
    let svg = line(63, 35, 63, 216) + line(63, scale(0), 530, scale(0), grid);
    svg +=
      txt(48, 41, round(hi, 1), 15, ink, "end") +
      txt(48, 221, round(lo, 1), 15, ink, "end");
    svg += range(5, (i) => txt(63 + i * 116, 251, i / 2 + " h", 15));
    svg += path(
      points(201, (i) => [63 + i * 2.32, scale(8 * Math.exp((-k * i) / 100))]),
    );
    svg += path(
      values.map((v, i) => [63 + (i * 464) / n, scale(v)]),
      amber,
      2,
    );
    svg += range(n + 1, (i) =>
      dot(63 + (i * 464) / n, scale(values[i]), 4, amber),
    );
    return [
      svg,
      `Step ${round(h, 3)} h · Final estimate ${round(values[n], 3)} · Exact ${round(exact, 3)}`,
      [
        ["Hours", "Euler", "Exact"],
        ...values.map((v, i) => [
          round(i * h, 3),
          round(v, 4),
          round(8 * Math.exp(-i * h * k), 4),
        ]),
      ],
    ];
  },
  answer:
    "At every step multiply the current amount by 1 − rate × step length. A negative multiplier alternates signs. A magnitude above one increases successive deviations. More steps reduce the interval while keeping the final time fixed.",
};

const names = ["Adélie", ...species.slice(1)];
const colors = [green, amber, blue];
const marker = (i, x, y, s) =>
  i === 0
    ? dot(x, y, s, colors[i])
    : i === 1
      ? rect(x - s, y - s, 2 * s, 2 * s, colors[i])
      : `<path fill="${colors[i]}" d="M${x} ${y - s * 1.4}l${s * 1.25} ${s * 2.4}h-${s * 2.5}z"/>`;
let survey;
const fieldStudy = {
  title: "Palmer penguins",
  art: 12,
  mode: "Data",
  intro:
    "Explore 344 observations near Palmer Station. Compare the association between flipper length and body mass for all species, then Adélie alone. The axes stay fixed across groups. The vertical-axis label is at the top left. Pearson r summarizes linear association.",
  fields: [
    ["Horizontal axis", [axes[2], axes[0], axes[1], axes[3]]],
    ["Vertical axis", [axes[3], axes[1], axes[0], axes[2]]],
    ["Species", ["All species", ...names]],
    ["Island", ["All islands", ...islands]],
    ["Year", ["All years", "2007", "2008", "2009"]],
  ],
  async load() {
    if (!survey) {
      const response = await fetch("./data/penguins.csv");
      if (!response.ok) throw Error("Survey unavailable");
      survey = readSurvey(await response.text());
    }
    return survey;
  },
  draw([xi, yi, s, i, year], state) {
    const rows = state.data || survey;
    if (!rows)
      return [
        txt(280, 135, "Opening field notebook…", 18),
        "Loading the survey",
      ];
    const x = [2, 0, 1, 3][xi],
      y = [3, 1, 0, 2][yi];
    const { paired, selected, excluded, mx, my, correlation } = compareSurvey(
      rows,
      x,
      y,
      s,
      i,
      year,
    );
    const limits = [
      [30, 65],
      [12, 24],
      [170, 240],
      [2500, 6500],
    ];
    const tick = (j, a) => limits[j][0] + (limits[j][1] - limits[j][0]) * a;
    const map = (row, j) =>
      (row.values[j] - limits[j][0]) / (limits[j][1] - limits[j][0]);
    let svg =
      txt(14, 19, axes[y], 15, ink, "start") + txt(298, 263, axes[x], 15);
    svg += range(
      3,
      (j) =>
        marker(j, 224 + 113 * j, 13, 5) +
        txt(235 + 113 * j, 18, names[j], 14, colors[j], "start"),
    );
    for (let j = 0; j <= 4; j++) {
      const xn = 70 + 114 * j,
        yn = 215 - 44 * j;
      svg +=
        line(70, yn, 526, yn, grid, 1) +
        line(xn, 39, xn, 215, grid, 1) +
        txt(60, yn + 5, round(tick(y, j / 4)), 14, ink, "end") +
        txt(xn, 237, round(tick(x, j / 4)), 14);
    }
    svg +=
      '<g opacity=".75">' +
      paired
        .map((r) =>
          marker(r.s, 70 + 456 * map(r, x), 215 - 176 * map(r, y), 3.6),
        )
        .join("") +
      "</g>";
    if (!paired.length)
      svg +=
        rect(101, 97, 392, 56, "#fffaf1", 9) +
        txt(298, 131, "No pairs in this sample", 18);
    const status =
      x === y
        ? "Same variable on both axes"
        : correlation === null
          ? "r unavailable"
          : "r = " + round(correlation, 3);
    const table = [
      ["Row", "Species", "Island", "Year", axes[x], axes[y]],
      ...paired.map((r) => [
        r.number,
        names[r.s],
        islands[r.island],
        r.year,
        r.values[x],
        r.values[y],
      ]),
    ];
    return [
      svg,
      `${paired.length} of ${selected} plotted · ${excluded} missing · ${status}`,
      table,
      paired.length
        ? `Mean ${axes[x].toLowerCase()} · ${round(mx)}. Mean ${axes[y].toLowerCase()} · ${round(my)}.`
        : "Try another species or island. No observations here does not establish absence in nature.",
    ];
  },
  answer:
    "All species give r ≈ 0.87 for flipper length and mass. Adélie alone gives r ≈ 0.47. Differences between groups contribute to the pooled trend. The two missing measurement pairs are excluded. No other columns are required. Species and islands are unevenly represented, so neither scatterplot isolates a causal effect.",
};

export const explorers = {
  penguins: fieldStudy,
  leaf,
  lineage: tree,
  sampling,
  lever: joint,
  diversity: community,
  pixels: segment,
  seasons,
  circulation,
  euler: stability,
};
