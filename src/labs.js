import { explorers } from "./explorers.js";
import { randomStream } from "./experiments.js";
import {
  ratio,
  feedback,
  spikes,
  cross,
  move,
  rotate,
  molecules,
  drift,
  chain,
  contacts,
  predict,
} from "./models.js";
const green = "#15715d",
  amber = "#c06023",
  dark = "#153f38";
const line = (x, y, a, b, c = dark, w = 2) =>
  `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const txt = (x, y, s, size = 18, c = dark) =>
  `<text x="${x}" y="${y}" font-weight="600" font-size="${size}" fill="${c}" text-anchor="middle">${s}</text>`;
const circle = (x, y, r, c) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const polygon = (points, c) =>
  `<polygon points="${points.join(" ")}" fill="${c}" stroke="white" stroke-width="2"/>`;
function chart(values, ref, label) {
  const min = Math.min(0, ...values),
    max = Math.max(...values, ref, 1);
  const y = (v) => 207 - (168 * (v - min)) / (max - min);
  return (
    line(62, 25, 62, 210) +
    line(62, 210, 537, 210) +
    Array.from({ length: 5 }, (_, i) =>
      txt(62 + (i * 475) / 4, 231, (i * (values.length - 1)) / 4, 14),
    ).join("") +
    line(62, y(ref), 537, y(ref), amber) +
    [min, max]
      .map((v) => txt(34, y(v) + 6, Number(v.toFixed(1)), 14))
      .join("") +
    txt(300, 260, label, 16) +
    `<polyline fill="none" stroke="${green}" stroke-width="3" points="${values.map((v, i) => [62 + (475 * i) / (values.length - 1), y(v)]).join(" ")}"/>`
  );
}
export const labs = {
  ...explorers,
  drift: {
    title: "Genetic drift",
    art: 8,
    mode: "2D",
    intro:
      "Start with equal numbers of light and dark tokens. Each generation draws a new population with replacement. Change the random seed to see another history. Does a higher sampling weight guarantee a dark majority after 40 generations?",
    fields: [
      ["Population", 4, 200, 40, 2],
      ["Random seed", 1, 100, 7, 1],
      ["Dark token weight", 0.5, 1.5, 1, 0.05],
    ],
    draw([n, s, w]) {
      const values = drift(n, s, w);
      return [
        chart(values, 0.5, "Generation 0 to 40 · dark fraction"),
        "Final dark fraction · " + (values.at(-1) * 100).toFixed(1) + "%",
        [
          ["Generation", "Dark fraction"],
          ...values.map((v, i) => [i, +v.toFixed(4)]),
        ],
      ];
    },
    answer:
      "A weight of one gives neutral drift. Sampling alone can remove a color, especially in a small population. A weight above one favors dark tokens but chance still matters. The orange line marks the starting fraction. This model omits mutation and migration.",
  },
  contacts: {
    title: "Contact maps",
    art: 10,
    mode: "3D",
    intro:
      "Rotate a folded chain of six points on a unit grid. The matrix marks all distinct pairs closer than the cutoff. Move the cutoff from 1.1 to 1.5 and predict which entries will change. Rotation changes only the view.",
    fields: [
      ["Strict cutoff", 0.8, 1.9, 1.1, 0.05],
      ["Rotation", -180, 180, 30, 1],
      ["Tilt", -90, 90, -23, 1],
    ],
    draw([cutoff, a, b]) {
      const points = chain
        .map((p) =>
          rotate(
            p.map((x) => x - 0.5),
            a,
            b,
          ),
        )
        .map(([x, y, z], i) => ({ x: 126 + 117 * x, y: 138 + 117 * y, z, i }));
      const edges = points
        .slice(1)
        .map(({ x, y }, i) => line(points[i].x, points[i].y, x, y, amber, 6))
        .join("");
      const dots = points
        .sort((a, b) => a.z - b.z)
        .map(
          ({ x, y, i }) =>
            circle(x, y, 15, green) + txt(x, y + 5, i + 1, 15, "white"),
        )
        .join("");
      const matrix = contacts(cutoff);
      let cells = "";
      matrix.forEach((row, i) => {
        cells += txt(344 + i * 34, 29, i + 1) + txt(310, 60 + i * 34, i + 1);
        row.forEach((bit, j) => {
          cells +=
            '<rect x="' +
            (328 + j * 34) +
            '" y="' +
            (39 + i * 34) +
            '" width="31" height="31" rx="4" fill="' +
            (i === j ? "#f3d6bb" : bit ? green : "#d1e2d9") +
            '"/>';
        });
      });
      return [
        edges + dots + cells + txt(426, 263, "Green = contact", 16),
        matrix.flat().filter(Boolean).length / 2 +
          " of 15 unique pairs in contact",
        [
          ["Point", 1, 2, 3, 4, 5, 6],
          ...matrix.map((row, i) => [i + 1, ...row.map(Number)]),
        ],
      ];
    },
    answer:
      "At 1.1 only unit distances count. A cutoff of 1.5 adds face diagonals of length √2. The six self-pairs stay excluded. Each contact appears twice in the symmetric matrix.",
  },
  prediction: {
    title: "Held-out predictions",
    art: 12,
    mode: "2D",
    intro:
      "Predict synthetic bird counts at a site excluded from training. Compare the mean of all training counts with separate means by quarter. The plot shows observed counts at the held-out site. Find a site where the seasonal model performs worse.",
    fields: [["Test site", ["A", "B", "C", "D", "E"]]],
    draw([i]) {
      const { test, flat, seasonal, baseline, error } = predict(i);
      const path = (vals, c) =>
        '<polyline stroke="' +
        c +
        '" stroke-width="3" fill="none" points="' +
        vals.map((y, x) => [80 + 130 * x, 210 - 7 * y]).join(" ") +
        '"/>';
      const fig =
        path(seasonal, green) +
        line(80, 210 - flat * 7, 470, 210 - flat * 7, amber, 3) +
        test
          .map(
            (y, x) =>
              circle(80 + 130 * x, 210 - 7 * y, 6, dark) +
              txt(80 + 130 * x, 194 - 7 * y, y, 16) +
              txt(80 + 130 * x, 214, "Q" + (x + 1), 16),
          )
          .join("");
      return [
        fig +
          txt(105, 253, "● Observed", 16) +
          txt(283, 253, "Seasonal", 16, green) +
          txt(454, 253, "Baseline", 16, amber),
        "Mean absolute error · Baseline " +
          baseline.toFixed(2) +
          " · Seasonal " +
          error.toFixed(2),
        [
          ["Quarter", "Observed", "Baseline", "Seasonal"],
          ...test.map((v, j) => [j + 1, v, flat, seasonal[j]]),
        ],
      ];
    },
    answer:
      "Site D has a flatter series. The seasonal pattern learned elsewhere overstates its summer peak. Both methods use exactly four training sites. Compare across all five choices before drawing conclusions. These counts were invented for teaching.",
  },

  scale: {
    title: "Surface & volume",
    art: 1,
    mode: "3D",
    intro:
      "How much membrane is available for exchange? This cube approximates a cell. Compare the area and volume when the side doubles.",
    fields: [
      ["Edge length (µm)", 1, 10, 3, 1],
      ["View angle", 10, 80, 32, 1],
    ],
    draw([s, angle]) {
      const cube = (x, len) => {
        const points = Array.from({ length: 8 }, (_, i) =>
          rotate([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1], angle, -23),
        ).map(([a, b]) => [x + a * len, 132 + b * len]);
        return [
          [[4, 5, 7, 6], green],
          [[0, 4, 6, 2], "#56a78c"],
          [[0, 1, 5, 4], "#99dac0"],
        ]
          .map(([face, c]) =>
            polygon(
              face.map((i) => points[i]),
              c,
            ),
          )
          .join("");
      };
      return [
        cube(130, 13) +
          cube(402, 6.5 * s) +
          txt(130, 260, "Reference · 2 µm") +
          txt(402, 260, s + " µm"),
        `Area ${6 * s * s} µm² · Volume ${s ** 3} µm³ · Ratio ${+ratio(s).toFixed(2)} µm⁻¹`,
        [
          ["Edge (µm)", "Area (µm²)", "Volume (µm³)", "Area per volume"],
          ...[2, s].map((x) => [x, 6 * x * x, x ** 3, +ratio(x).toFixed(3)]),
        ],
      ];
    },
    answer:
      "Area grows with the square of length, volume with the cube. The ratio halves. A thin sheet or branched shape can avoid some of this constraint.",
  },
  molecule: {
    title: "Molecular geometry",
    art: 2,
    mode: "3D",
    intro:
      "Drag the molecule or use the angle controls. Can you make a tetrahedron look flat? Compare its projected angles with the actual bond angles. Bond lengths and atom sizes are schematic.",
    fields: [
      ["Molecule", molecules.map((m) => m.label)],
      ["Rotation", -180, 180, 25, 1],
      ["Tilt", -90, 90, -15, 1],
    ],
    draw([index, a, b]) {
      const m = molecules[index],
        atoms = [[0, 0, 0], ...m.points].map((p, i) => {
          const [x, y, z] = rotate(p, a, b),
            f = 1 / (1 - z * 0.15);
          return {
            x: 280 + 102 * f * x,
            y: 135 + (y - (index === 0 ? 0.24 : 0)) * 102 * f,
            z,
            r: (i ? 23 : 32) * f,
            s: i ? m.outer : m.center,
          };
        });
      const shade = { H: "#cde2da", O: "#da6334", C: "#195549" };
      const out =
        atoms
          .slice(1)
          .map((t) => line(atoms[0].x, atoms[0].y, t.x, t.y, "#70978b", 11))
          .join("") +
        atoms
          .sort((a, b) => a.z - b.z)
          .map(
            ({ x, y, r, s }, i) =>
              `<radialGradient id="atom${i}" cx=".32" cy=".24" r=".8"><stop stop-color="#fff" stop-opacity=".65"/><stop offset=".7" stop-color="${shade[s]}"/><stop offset="1" stop-color="#142c2a" stop-opacity=".36"/></radialGradient>` +
              circle(x, y, r, shade[s]) +
              circle(x, y, r, "url(#atom" + i + ")") +
              txt(x, y + 6, s, 18, s === "H" ? dark : "white"),
          )
          .join("");
      return [
        out,
        m.info,
        [
          ["Atom", "X", "Y", "Z"],
          ...[[0, 0, 0], ...m.points].map((point, k) => [
            k ? m.outer + k : m.center,
            ...rotate(point, a, b).map((v) => +v.toFixed(3)),
          ]),
        ],
      ];
    },
    answer:
      "All four bonds in methane have the same angle to one another. Rotating changes their projection, leaving every true distance and angle unchanged.",
  },
  diffusion: {
    title: "Diffusion sandbox",
    art: 3,
    mode: "2D",
    intro:
      "Start with 240 particles on the left. Predict the long-run fraction on the right. Advance in batches of 50 steps up to 2,000. Changing a setting restarts the walk. A seed lets you repeat it. The walls reflect particles and the center line is permeable.",
    fields: [
      ["Maximum step per axis", 2, 30, 15, 1],
      ["Random seed", 1, 100, 42, 1],
    ],
    draw([jump, seed], state, action) {
      if (state.jump !== jump || state.seed !== seed) {
        state.jump = jump;
        state.seed = seed;
        state.random = randomStream(seed);
        state.points = null;
        state.t = 0;
      }
      state.points ??= Array.from({ length: 240 }, () => [
        state.random() * 210,
        state.random() * 250,
      ]);
      state.t ??= 0;
      const end =
        action === "step"
          ? Math.min(2000, state.t + 50)
          : Math.min(2000, state.target ?? state.t);
      if (end > state.t) {
        for (let i = state.t; i < end; i++)
          state.points = move(state.points, 2 * jump, state.random);
        state.t = end;
        delete state.target;
      }
      const right = state.points.filter((p) => p[0] >= 270).length;
      return [
        line(280, 8, 280, 262, "#97b5a6") +
          state.points
            .map(([x, y], i) =>
              circle(
                10 + x,
                10 + y,
                i === 0 ? 6 : 3.6,
                i === 0 ? amber : green,
              ),
            )
            .join(""),
        `Step ${state.t} · Left ${240 - right} · Right ${right} (${Math.round(right / 2.4)}%)`,
        [
          ["Particle", "X", "Y"],
          ...state.points.map(([x, y], i) => [
            i + 1,
            +x.toFixed(2),
            +y.toFixed(2),
          ]),
        ],
      ];
    },
    answer:
      "Each side has equal area. With enough mixing, the expected share is half. Random fluctuations continue even at equilibrium. A larger step speeds up mixing in this toy model.",
  },
  inheritance: {
    title: "Inheritance grid",
    art: 4,
    mode: "2D",
    intro:
      "Pick the two parent genotypes. Each contributes one of its two alleles with equal probability. Which combinations give exactly one half aa? Each square is an equally likely pairing.",
    fields: [
      ["Parent 1", ["Aa", "AA", "aa"]],
      ["Parent 2", ["Aa", "AA", "aa"]],
    ],
    draw([x, y]) {
      const p = ["Aa", "AA", "aa"],
        a = p[x],
        b = p[y],
        { pairs, frequency } = cross(a, b);
      return [
        pairs
          .map((s, i) => {
            const x = 224 + 140 * (i % 2),
              y = 95 + 105 * Math.floor(i / 2);
            return (
              `<rect x="${x - 65}" y="${y - 47}" width="130" height="94" rx="12" fill="${s === "aa" ? "#f5cfae" : "#cce6da"}"/>` +
              txt(x, y + 10, s, 29) +
              (i < 2 ? txt(x, 30, b[i]) : "") +
              (i % 2 === 0 ? txt(128, y + 6, a[i / 2]) : "")
            );
          })
          .join(""),
        `AA ${pairs.filter((s) => s === "AA").length * 25}% · Aa ${pairs.filter((s) => s === "Aa").length * 25}% · aa ${frequency * 100}%`,
        [
          ["First allele", "Second allele", "Pair"],
          ...pairs.map((pair, i) => [a[Math.floor(i / 2)], b[i % 2], pair]),
        ],
      ];
    },
    answer:
      "Aa paired with aa gives 50% aa in either order. Expected frequencies describe many trials. Four boxes do not guarantee four actual outcomes in any family.",
  },
  signal: {
    title: "Spike train",
    art: 6,
    mode: "2D",
    intro:
      "Predict what raising the threshold will do to spike count. In this model each tick retains 92% of the prior value and adds the input. Reaching the orange threshold produces a spike marker at 24 and resets the state to zero.",
    fields: [
      ["Input per tick", 0.1, 5, 2, 0.1],
      ["Threshold", 4, 20, 13, 1],
    ],
    draw([i, t]) {
      const { data, n } = spikes(i, t);
      return [
        chart(data, t, "Time in ticks · signal in model units"),
        n + " spikes over 100 ticks",
        [
          ["Tick", "Signal", "Spike"],
          ...data.map((v, k) => [
            k,
            v === 24 ? 0 : +v.toFixed(3),
            v === 24 ? "Yes" : "No",
          ]),
        ],
      ];
    },
    answer:
      "A higher threshold requires more accumulated input. When the steady input divided by 0.08 is below threshold, leakage prevents a spike. The trace omits ion channels and refractory time.",
  },
  feedback: {
    title: "Feedback controller",
    art: 7,
    mode: "2D",
    intro:
      "Start eight units above a target. Each tick subtracts gain times the current or previous error. Find a gain that settles without delay but cycles with a one-tick delay. The orange line marks zero error.",
    fields: [
      ["Gain", 0, 2, 1, 0.05],
      ["Response", ["Immediate", "One tick late"]],
    ],
    draw([g, d]) {
      const a = feedback(g, d);
      return [
        chart(a, 0, "Time in ticks · error in model units"),
        "After 16 ticks · Error " + Number(a[16].toFixed(3)),
        [["Tick", "Error"], ...a.map((v, k) => [k, +v.toFixed(4)])],
      ];
    },
    answer:
      "At gain 1 the immediate rule reaches zero in one step. A delayed rule repeats a six-step pattern. This idealized error can grow without bounds because the model lacks physical limits.",
  },
  flow: {
    title: "Energy pyramid",
    art: 9,
    mode: "2D",
    intro:
      "Follow 1,000 units of new producer biomass energy through two transfers. Can you get 100 units at the top? Bar width represents energy. These efficiencies are hypothetical.",
    fields: [
      ["First transfer (%)", 5, 60, 20, 1],
      ["Second transfer (%)", 5, 60, 10, 1],
    ],
    draw([a, b]) {
      const n = [1000, 10 * a, (a * b) / 10];
      return [
        n
          .map(
            (v, i) =>
              `<rect x="${280 - v * 0.24}" y="${200 - i * 80}" width="${v * 0.48}" height="27" fill="${[green, "#509484", amber][i]}"/>` +
              txt(
                280,
                192 - i * 80,
                ["Producers", "Herbivores", "Predators"][i] + " · " + v,
              ),
          )
          .join(""),
        +((a * b) / 100).toFixed(2) + "% reaches the top",
        [
          ["Level", "Energy units"],
          ...n.map((v, k) => [["Producers", "Herbivores", "Predators"][k], v]),
        ],
      ];
    },
    answer:
      "For example 40% followed by 25% gives 10% overall. Material outside the next level’s biomass can feed decomposers, remain uneaten or be used in metabolism.",
  },
};
export function mountLab(host, id) {
  const lab = labs[id];
  let state = {};
  host.innerHTML = `<form class="experiment"><div class="stage"><svg viewBox="0 0 560 270" role="img" aria-label="${lab.title} model"></svg><output aria-live="polite"></output></div><div class="controls">${lab.fields.map(([title, lo, hi, v, step]) => `<label><span>${title} <b></b></span>${Array.isArray(lo) ? "<select>" + lo.map((o, i) => '<option value="' + i + '">' + o + "</option>").join("") + "</select>" : `<input type="range" min="${lo}" max="${hi}" step="${step}" value="${v}">`}</label>`).join("")}<div class="actions">${id === "diffusion" ? '<button class="btn" type="button">+50 steps</button>' : ""}<button type="reset" class="btn secondary">Reset</button></div></div></form>`;
  const fields = [...host.querySelectorAll("select,input")],
    svg = host.querySelector("svg");
  function render(action) {
    const values = fields.map((el) => {
      if (el.type === "range")
        el.previousElementSibling.querySelector("b").textContent = el.value;
      return +el.value;
    });
    const [graphic, summary] = lab.draw(values, state, action);
    svg.innerHTML = graphic;
    host.querySelector("output").textContent = summary;
  }
  host.oninput = () => render();
  host.querySelector("form").onreset = () => {
    state = {};
    setTimeout(render, 0);
  };
  host
    .querySelector("[type=button]")
    ?.addEventListener("click", () => render("step"));
  if (lab.mode === "3D") {
    svg.classList.add("rotate");
    svg.onpointerdown = (e) => {
      svg.setPointerCapture(e.pointerId);
      let x = e.clientX,
        y = e.clientY;
      svg.onpointermove = (m) => {
        if (!svg.hasPointerCapture(m.pointerId)) return;
        fields[1].value = +fields[1].value + (m.clientX - x) * 0.8;
        if (fields[2])
          fields[2].value = +fields[2].value + (y - m.clientY) * 0.8;
        x = m.clientX;
        y = m.clientY;
        render();
      };
    };
  }
  render();
}
