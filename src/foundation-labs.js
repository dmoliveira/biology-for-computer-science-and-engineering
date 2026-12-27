import {
  ink,
  green,
  amber,
  blue,
  grid,
  pale,
  rect,
  line,
  txt,
  dot,
  range,
  round,
} from "./plot.js";

// Compare two readings on a common axis. Activity is dimensionless, so a
// ratio can be read directly from the difference in the two pH values.
const ph = {
  title: "Reading the pH scale",
  art: 2,
  mode: "2D",
  intro:
    "Compare two readings on the same scale. The lower pH has the higher hydrogen ion activity. The activity labels are relative to pH 7. The result compares sample B with reference A.",
  fields: [
    ["Reference A (pH)", 4, 9, 7, 0.1],
    ["Sample B (pH)", 4, 9, 6, 0.1],
  ],
  draw([a, b]) {
    const x = (v) => 65 + (v - 4) * 86;
    const relative = (v) => round(10 ** (7 - v), 5);
    const ratio = round(10 ** (a - b), 6);
    let graph =
      txt(280, 23, "Hydrogen ion activity relative to pH 7", 17) +
      line(x(4), 84, x(9), 84, ink) +
      range(6, (i) => {
        const v = 4 + i;
        return (
          txt(x(v), 62, relative(v), 16, blue) +
          line(x(v), 74, x(v), 214, grid, 1.4) +
          txt(x(v), 104, v, 16) +
          line(x(v), 78, x(v), 90, ink)
        );
      }) +
      txt(529, 104, "pH", 15);
    for (const [i, v] of [a, b].entries()) {
      const y = 142 + 58 * i;
      const color = i ? amber : green;
      graph +=
        txt(27, y + 6, i ? "B" : "A", 19, color) +
        line(x(4), y, x(9), y, grid, 2) +
        dot(x(v), y, 10, color) +
        dot(x(v), y, 4, "white") +
        txt(x(v), y + 30, "pH " + v.toFixed(1), 16, color);
    }
    graph += txt(280, 260, "Each step right divides activity by ten", 15);
    return [
      graph,
      `B ÷ A = ${ratio} · B has ${ratio === 1 ? "equal" : ratio > 1 ? "higher" : "lower"} activity`,
      [
        [
          "Reading",
          "pH",
          "Activity relative to pH 7",
          "Activity relative to A",
        ],
        ["A", a, relative(a), 1],
        ["B", b, relative(b), ratio],
      ],
      `Change in pH from A to B = ${round(b - a, 1)}`,
    ];
  },
  answer:
    "A pH reading is the negative base-ten logarithm of hydrogen ion activity. Divide B’s activity by A’s by raising 10 to the power pH of A minus pH of B. From pH 7 to pH 6 the ratio is 10. The same ratio holds from pH 5 to pH 4. The readings alone do not tell you how much acid or base would change either sample.",
};

const osmosis = {
  title: "Water across a membrane",
  art: 3,
  mode: "2D",
  intro:
    "A membrane lets water pass and keeps solutes on their own sides. At the same height, compare water potential inside and outside a plant cell. Outside pressure is zero. Predict the direction of net movement at this instant.",
  fields: [
    ["Outside solute (MPa)", -1.2, 0, -0.2, 0.1],
    ["Inside solute (MPa)", -1.2, 0, -0.8, 0.1],
    ["Inside pressure (MPa)", 0, 1.2, 0.6, 0.1],
  ],
  draw([outside, inside, pressure]) {
    // All three controls use tenths of a megapascal. A balance should
    // read exactly zero when, for example, -0.8 + 0.6 equals -0.2.
    const inner = round(inside + pressure, 1);
    const difference = round(outside - inner, 1);
    const direction =
      difference === 0
        ? "No net flow"
        : difference > 0
          ? "Water enters"
          : "Water leaves";
    const chamber = (x, title, solute, p, potential) =>
      rect(x, 32, 212, 203, pale, 12) +
      txt(x + 106, 61, title, 19) +
      txt(x + 106, 90, `Solute ${solute.toFixed(1)} MPa`, 16, blue) +
      txt(x + 106, 116, `Pressure ${p.toFixed(1)} MPa`, 16, green) +
      line(x + 18, 131, x + 194, 131, grid) +
      txt(x + 106, 158, "Water potential", 16) +
      txt(x + 106, 192, potential.toFixed(1) + " MPa", 23) +
      range(12, (i) =>
        dot(x + 23 + i * 15, 216, 5, i < -solute * 10 ? blue : grid),
      );
    let graphic =
      chamber(18, "Outside", outside, 0, outside) +
      chamber(330, "Inside", inside, pressure, inner) +
      txt(280, 19, "Membrane", 15) +
      line(275, 31, 275, 228, green, 3, "6 6") +
      line(285, 31, 285, 228, green, 3, "6 6");
    if (difference !== 0) {
      const sign = Math.sign(difference);
      const tip = 280 + 38 * sign;
      graphic +=
        line(280 - 38 * sign, 177, tip, 177, amber, 5) +
        line(tip - 12 * sign, 167, tip, 177, amber, 5) +
        line(tip - 12 * sign, 187, tip, 177, amber, 5);
    }
    graphic += txt(280, 260, direction, 17, amber);
    return [
      graphic,
      `${direction} · Outside minus inside = ${difference} MPa`,
      [
        ["Side", "Solute (MPa)", "Pressure (MPa)", "Water potential (MPa)"],
        ["Outside", outside, 0, outside],
        ["Inside", inside, pressure, inner],
      ],
      "Water moves toward lower potential. The dots show the magnitude of each solute term.",
    ];
  },
  answer:
    "Add the solute and pressure terms on each side. At the starting settings the outside is at −0.2 MPa. Inside, −0.8 + 0.6 gives −0.2 MPa too. The water molecules still cross in both directions, with zero net transfer. Reducing the inside pressure to 0.4 MPa lowers the inside potential to −0.4 MPa and water enters. The model omits height differences and binding to surfaces.",
};

export const foundationLabs = { ph, osmosis };
