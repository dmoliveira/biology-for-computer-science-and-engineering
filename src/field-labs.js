import {
  pondProfile,
  messageHistory,
  clockPeaks,
  foragingRates,
  randomization,
  scoreSplits,
  splits,
  readIris,
  irisThreshold,
  irisMeasures,
  irisSpecies,
} from "./observations.js";
import {
  ink,
  green,
  amber,
  blue,
  grid,
  pale,
  round,
  pct,
  range,
  rect,
  dot,
  line,
  txt,
  path,
} from "./plot.js";

// The printed figures and the interactive lab use the same 560 × 270 view.
// Keep the axes fixed during comparisons whenever the model permits it.
const label = (x, y, text, color = ink) => txt(x, y, text, 16, color);
const mark = (x, y, color) => dot(x, y, 7, color) + dot(x, y, 3, "white");
const signed = (value) => (value > 0 ? "+" : "") + round(value, 3);

const pond = {
  title: "Light in a pond",
  art: 19,
  mode: "2D",
  intro:
    "The model halves the light at each half-depth. Gross carbon gain follows the light and respiration stays constant. Move the depth marker to find the balance between gain and loss.",
  fields: [
    ["Half-depth (m)", 1, 4, 2, 1],
    ["Surface gain (units/h)", 2, 12, 8, 1],
    ["Respiration (units/h)", 1, 6, 2, 1],
    ["Depth (m)", 0, 12, 4, 1],
  ],
  draw([half, surface, loss, z]) {
    const profile = pondProfile(half, surface, loss, z);
    const { rows, selected, balance } = profile;
    const x = (depth) => 55 + depth * 39;
    const y = (rate) => 150 - 10 * rate;
    const graph =
      label(129, 20, "Gross gain", green) +
      label(283, 20, "Respiration", blue) +
      label(436, 20, "Net gain", amber) +
      [-6, 0, 6, 12]
        .map(
          (v) =>
            line(55, y(v), 523, y(v), v === 0 ? ink : grid, v === 0 ? 1.6 : 1) +
            label(31, y(v) + 5, v),
        )
        .join("") +
      range(7, (i) => label(x(i * 2), 232, i * 2)) +
      label(290, 259, "Depth (m) · carbon units per hour") +
      line(x(z), 30, x(z), 211, ink, 1.5, "4 4") +
      line(55, y(loss), 523, y(loss), blue, 2.6, "5 4") +
      path(
        rows.map((r) => [x(r.depth), y(r.gross)]),
        green,
      ) +
      path(
        rows.map((r) => [x(r.depth), y(r.net)]),
        amber,
      ) +
      mark(x(z), y(selected.net), amber) +
      mark(x(z), y(selected.gross), green);
    const place =
      balance === null
        ? "No balance at any depth"
        : balance > 12
          ? "Balance below 12 m"
          : "Balance at " + round(balance, 2) + " m";
    return [
      graph,
      `${z} m · Net ${signed(selected.net)} units/h · ${place}`,
      [
        [
          "Depth (m)",
          "Light (%)",
          "Gross (units/h)",
          "Loss (units/h)",
          "Net (units/h)",
        ],
        ...rows.map((r) => [
          r.depth,
          round(100 * r.light, 3),
          round(r.gross, 4),
          r.loss,
          round(r.net, 4),
        ]),
      ],
      `${pct(selected.light)} of surface light remains. Gross gain is ${round(selected.gross, 3)} units/h. The dashed vertical line marks the chosen depth.`,
    ];
  },
  answer:
    "Each half-depth multiplies the light fraction by 1/2. At 4 m with a half-depth of 2 m, the fraction is 1/4. A gross surface rate of 8 then falls to 2 units per hour, balancing a loss of 2. The model omits saturation, mixing and changes in respiration.",
};

const messages = {
  title: "RNA and protein signals",
  art: 20,
  mode: "2D",
  intro:
    "Choose a recorded message pattern and compare it with the modeled protein reading. Each tick retains a fraction of the last protein reading and adds the preceding message signal. The units are illustrative.",
  fields: [
    ["Message pattern", ["Short pulse", "Long pulse", "Two pulses"], null, 0],
    ["Protein retained (%)", 0, 90, 50, 5],
    ["Reading (tick)", 0, 10, 4, 1],
  ],
  draw([trace, retained, tick]) {
    const rows = messageHistory(trace, retained);
    const max = Math.max(...rows.map((r) => r.protein));
    const first = rows.find((r) => r.protein === max).tick;
    const x = (t) => 52 + t * 47;
    const y = (v) => 209 - v * 9.5;
    const graph =
      label(165, 21, "Message · columns", blue) +
      label(410, 21, "Protein · line", green) +
      [0, 4, 8, 12, 16]
        .map((v) => line(52, y(v), 522, y(v), grid, 1) + label(28, y(v) + 5, v))
        .join("") +
      rows
        .map(
          (r) =>
            rect(
              x(r.tick) - 11,
              y(r.message),
              22,
              209 - y(r.message),
              blue,
              2,
            ) + label(x(r.tick), 231, r.tick),
        )
        .join("") +
      line(x(tick), 36, x(tick), 210, amber, 1.7, "4 4") +
      path(rows.map((r) => [x(r.tick), y(r.protein)])) +
      rows.map((r) => dot(x(r.tick), y(r.protein), 3.7, green)).join("") +
      mark(x(tick), y(rows[tick].protein), amber) +
      label(280, 260, "Tick · signal in model units");
    return [
      graph,
      `Tick ${tick} · RNA ${rows[tick].message} · Protein ${round(rows[tick].protein, 3)}`,
      [
        ["Tick", "RNA", "Protein"],
        ...rows.map((r) => [r.tick, r.message, round(r.protein, 5)]),
      ],
      `First protein maximum at tick ${first} (${round(max, 3)} units). The marker follows the selected reading.`,
    ];
  },
  answer:
    "At tick 0 the protein reading is zero. The next reading equals the retained share of the current protein plus the current message signal. With two readings of 4 and retention of 50%, the protein readings at ticks 1 and 2 are 4 and 6. The tail reflects persistence in this model. It cannot measure real translation or protein activity.",
};

function clockTime(hour) {
  const h = String(Math.floor(hour)).padStart(2, "0");
  return h + (hour % 1 === 0 ? ":00" : ":30");
}
const clock = {
  title: "A free-running clock",
  art: 21,
  mode: "2D",
  intro:
    "Compare successive peaks with a 24-hour reference. A vertical line marks the reference time. A peak can cross midnight, so check the day number as well as the hour.",
  fields: [
    ["Period (h)", 22, 26, 23, 0.5],
    ["First peak (h)", 0, 23, 6, 1],
    ["Intervals", 2, 12, 7, 1],
  ],
  draw([period, start, n]) {
    const peaks = clockPeaks(period, start, n);
    const last = peaks.at(-1);
    const x = (h) => 62 + h * 19.4,
      y = (i) => 42 + i * 14.6;
    let graph =
      label(56, 20, "Cycle") +
      label(234, 20, "Peak", green) +
      label(398, 20, "Reference", amber);
    graph += range(
      5,
      (i) =>
        line(x(i * 6), 30, x(i * 6), 223, grid, 1) +
        label(x(i * 6), 244, i * 6),
    );
    graph += line(x(start), 30, x(start), y(n) + 7, amber, 2, "4 4");
    for (const p of peaks) {
      const v = y(p.cycle);
      graph += line(62, v, x(24), v, grid, 0.8) + txt(37, v + 4, p.cycle, 13);
      graph += dot(x(p.local), v, 5.8, green);
    }
    graph += label(294, 265, "Time of day (hours)");
    const offset =
      last.shift === 0
        ? "On time"
        : round(Math.abs(last.shift)) +
          " h " +
          (last.shift < 0 ? "early" : "late");
    return [
      graph,
      `Day ${last.day} · ${clockTime(last.local)} · ${offset}`,
      [
        ["Cycle", "Elapsed (h)", "Day", "Time", "Shift (h)"],
        ...peaks.map((p) => [
          p.cycle,
          p.elapsed,
          p.day,
          clockTime(p.local),
          p.shift,
        ]),
      ],
      "The first peak is cycle 0. Each dot marks a peak. Earlier peaks have negative shifts in the table.",
    ];
  },
  answer:
    "Start at the first peak and add one period for each interval. Subtract 24 hours per interval to get the shift. The clock face wraps at midnight. The shift column keeps the full difference. This free-running model has no external cues or changes in period.",
};

const foraging = {
  title: "Foraging and travel time",
  art: 22,
  mode: "2D",
  intro:
    "A bird visits identical food patches. Each minute at a patch gives less food than the previous one. Compare total food with the average gain per minute, including travel. When should the bird leave?",
  fields: [
    ["Travel time (min)", 1, 12, 3, 1],
    ["Feeding time (min)", 1, 12, 6, 1],
  ],
  draw([travel, duration]) {
    const { rows, best, departures } = foragingRates(travel);
    const current = rows[duration - 1];
    const x = (t) => 20 + t * 40.5,
      y = (v) => 212 - v * 9.8;
    let graph =
      label(139, 19, "Gain per minute", green) +
      label(409, 19, "Selected visit", amber) +
      [0, 6, 12, 18]
        .map((v) => line(60, y(v), 528, y(v), grid, 1) + label(31, y(v) + 5, v))
        .join("") +
      line(60, y(best), 528, y(best), green, 1.5, "5 4") +
      path(rows.map((r) => [x(r.duration), y(r.rate)]));
    for (const row of rows) {
      const t = row.duration;
      graph += label(x(t), 235, t) + dot(x(t), y(row.rate), 4, green);
      if (departures.includes(t))
        graph += txt(x(t), y(row.rate) - 12, "Best", 14, green);
    }
    graph +=
      mark(x(duration), y(current.rate), amber) +
      label(292, 260, "Minutes feeding at one patch");
    return [
      graph,
      `${current.gain} units · ${round(current.rate)} units/min · Best at ${departures.join(" or ")} min`,
      [
        [
          "Feeding (min)",
          "Last minute",
          "Total gain",
          "Trip (min)",
          "Gain/min",
        ],
        ...rows.map((r) => [
          r.duration,
          r.additional,
          r.gain,
          r.duration + travel,
          round(r.rate, 4),
        ]),
      ],
      `Best rate ${round(best)} units/min. The average includes ${travel} min of travel between patches.`,
    ];
  },
  answer:
    "The first minute gives 24 units, the second 22 and the twelfth 2. For t minutes the total is t × (25 − t). Divide by t plus travel time. With three minutes of travel, six feeding minutes yield 114 units in nine minutes, the best mean rate. The model omits risk, flight energy and variation between patches.",
};

const shuffle = {
  title: "Randomization test",
  art: 23,
  mode: "2D",
  intro:
    "Eight simulated plants grew by 2 through 9 mm. Four were assigned to each group. Choose one possible assignment and count all results at least as extreme. The differences are mean A minus mean B.",
  fields: [
    ["Assignment", 1, 70, 70, 1],
    ["Comparison", ["Two-sided", "A higher", "A lower"], null, 0],
  ],
  draw([choice, dir]) {
    const { groupA, groupB, difference, bins, count, total, probability } =
      randomization(choice, dir);
    const x = (i) => 62 + 28.6 * i;
    const top = Math.max(...bins.map((b) => b.count));
    let graph =
      label(146, 20, "Other assignments", ink) +
      label(429, 20, "Counted in test", amber) +
      line(47, 211, 535, 211, ink, 1.4);
    bins.forEach((b, i) => {
      const h = (140 * b.count) / top;
      graph +=
        rect(x(i) - 10, 211 - h, 20, h, b.extreme ? amber : green, 3) +
        txt(x(i), 203 - h, b.count, 14) +
        (i % 2 === 0 ? label(x(i), 235, b.difference) : "");
      if (b.difference === difference) graph += dot(x(i), 216, 4, ink);
    });
    graph += label(
      292,
      259,
      "Mean difference (mm) · dot marks the observed value",
    );
    return [
      graph,
      `A − B ${signed(difference)} mm · ${count}/${total} · p = ${round(probability, 4)}`,
      [
        ["A − B (mm)", "Assignments", "Counted"],
        ...bins.map((b) => [b.difference, b.count, b.extreme ? "Yes" : "No"]),
      ],
      `Group A (mm) · ${groupA.join(", ")}. Group B (mm) · ${groupB.join(", ")}. Choose the test direction before looking at results.`,
    ];
  },
  answer:
    "Under the no-effect hypothesis, the same eight growth readings occur for any allocation. There are 70 equal chances to choose four of eight labeled plants for group A. A two-sided comparison counts differences at least as large in magnitude as the observed one. A directed comparison counts one tail including ties. The result is conditional on this design.",
};

const trees = {
  title: "Three possible trees",
  art: 24,
  mode: "2D",
  intro:
    "Compare three unrooted trees for four imaginary species. A slider counts characters with the same state in each named pair. One change explains a matching split and two explain a conflict. Which trees tie for the lowest cost?",
  fields: splits.map((split, i) => [split + " columns", 0, 8, [3, 2, 0][i], 1]),
  draw(counts) {
    const { rows, minimum, winners } = scoreSplits(counts);
    let graph = label(280, 20, "Unrooted trees · fewer changes is better");
    rows.forEach(({ split, cost }, i) => {
      const x = 22 + 178 * i,
        active = cost === minimum,
        c = active ? green : ink;
      const tips = split.replace(" | ", "");
      graph += rect(x, 37, 160, 216, active ? pale : "#fffdf7", 12);
      graph += txt(x + 80, 64, split, 17, c);
      graph += line(x + 49, 134, x + 111, 134, c, 4);
      for (const [k, l] of [...tips].entries()) {
        const side = k < 2 ? 0 : 1,
          px = x + (side ? 134 : 26),
          py = k % 2 === 0 ? 94 : 174;
        graph +=
          line(x + (side ? 111 : 49), 134, px, py, c, 3) +
          dot(px, py, 14, active ? green : blue) +
          txt(px, py + 5, l, 15, "white");
      }
      graph +=
        txt(x + 80, 211, cost + " changes", 17, c) +
        txt(
          x + 80,
          236,
          active ? (winners.length === 1 ? "Lowest cost" : "Tied lowest") : "",
          15,
          c,
        );
    });
    const outcome =
      winners.length === 3
        ? "All three tie"
        : winners.join(" and ") + (winners.length === 2 ? " tie" : "");
    return [
      graph,
      `${outcome} · Minimum ${minimum} changes`,
      [
        ["Split", "Matching", "Conflicting", "Changes"],
        ...rows.map((r) => [r.split, r.matching, r.conflicting, r.cost]),
      ],
      "Equal weights. A constant character contributes zero to every tree. A character unique to one tip adds one to all three.",
    ];
  },
  answer:
    "For a binary feature, states 0, 0, 1, 1 favor AB | CD. One change on the internal branch suffices. Either rival needs two. Add the costs for all informative columns. Tied trees have equal support under this rule. A preferred split is a hypothesis and lacks a direction until you choose a root.",
};

const iris = {
  title: "Iris measurements",
  art: 23,
  mode: "Data",
  intro:
    "Each dot is one flower from the UCI Iris dataset. The rule flags a flower when its measurement is at least the cutoff. Compare missed flowers and false alarms for a target species. Try petal length at 5 and 5.5 cm.",
  fields: [
    ["Measurement", irisMeasures, null, 2],
    ["Cutoff (cm)", 0, 8, 5, 0.1],
    ["Target species", irisSpecies, null, 2],
  ],
  async load() {
    const r = await fetch("./data/iris.csv");
    if (!r.ok) throw Error("Iris measurements unavailable");
    return readIris(await r.text());
  },
  draw([measure, cutoff, target], { data }) {
    const result = irisThreshold(data, measure, cutoff, target);
    const {
      groups,
      records,
      hits,
      falseAlarms,
      misses,
      correctRejections,
      recall,
      precision,
    } = result;
    const x = (cm) => 114 + cm * 51;
    let graph = label(
      278,
      19,
      irisMeasures[measure] + " · cutoff ≥ " + cutoff.toFixed(1) + " cm",
    );
    graph += range(
      9,
      (i) => line(x(i), 31, x(i), 221, grid, 1) + label(x(i), 243, i),
    );
    for (const [j, g] of groups.entries()) {
      const y = 83 + 65 * j;
      graph +=
        label(56, y - 16, g.species, j === target ? green : ink) +
        txt(56, y + 4, g.flagged + " of " + g.values.length, 14, ink) +
        line(107, y + 5, 531, y + 5, grid, 1);
      const counts = new Map();
      for (const val of g.values) counts.set(val, (counts.get(val) || 0) + 1);
      const spacing = Math.min(5, 43 / Math.max(...counts.values()));
      for (const [val, n] of counts) {
        graph += range(n, (i) =>
          dot(x(val), y - spacing * i, 2.35, val >= cutoff ? amber : green),
        );
      }
    }
    graph +=
      line(x(cutoff) - 2.9, 28, x(cutoff) - 2.9, 222, ink, 1.4, "5 4") +
      txt(289, 264, "Measurement (cm) · counts show flagged flowers", 15);
    const header = [
      "Row",
      "Species",
      irisMeasures[measure] + " (cm)",
      "Flagged",
      "Expected",
    ];
    const table = [
      header,
      ...records.map((r) => [
        r.number,
        r.species,
        r.value,
        r.positive ? "Yes" : "No",
        r.species === irisSpecies[target] ? "Yes" : "No",
      ]),
    ];
    return [
      graph,
      `${irisSpecies[target]} · ${hits} hit${hits === 1 ? "" : "s"} · ${misses} miss${misses === 1 ? "" : "es"} · ${falseAlarms} false alarm${falseAlarms === 1 ? "" : "s"}`,
      table,
      `${correctRejections} correct rejection${correctRejections === 1 ? "" : "s"}. Recall ${pct(recall)}. Precision ${precision === null ? "unavailable with no flags" : pct(precision)}. The dashed line includes the cutoff value.`,
    ];
  },
  answer:
    "The labels identify the recorded species. For virginica at 5.0 cm of petal length, 44 of 50 reach the cutoff. Two versicolor flowers also qualify. Raising it to 5.5 cm removes those false alarms but leaves 22 virginica flowers below the line. These are sample counts. The groups have equal size and do not estimate species prevalence in the wild.",
};

export const fieldLabs = {
  pond,
  messages,
  clock,
  foraging,
  shuffle,
  iris,
  trees,
};
