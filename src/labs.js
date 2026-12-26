import {
  ratio,
  feedback,
  spikes,
  cross,
  move,
  rotate,
  molecules,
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
  const y = (v) => 228 - (186 * (v - min)) / (max - min);
  return (
    line(62, 25, 62, 231) +
    line(62, 231, 537, 231) +
    line(62, y(ref), 537, y(ref), amber) +
    [min, max]
      .map((v) => txt(34, y(v) + 6, Number(v.toFixed(1)), 14))
      .join("") +
    txt(300, 260, label, 16) +
    `<polyline fill="none" stroke="${green}" stroke-width="3" points="${values.map((v, i) => [62 + (475 * i) / (values.length - 1), y(v)]).join(" ")}"/>`
  );
}
export const labs = {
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
      return [out, m.info];
    },
    answer:
      "All four bonds in methane have the same angle to one another. Rotating changes their projection, leaving every true distance and angle unchanged.",
  },
  diffusion: {
    title: "Diffusion sandbox",
    art: 3,
    mode: "2D",
    intro:
      "Start with 240 particles on the left. Predict the long-run fraction on the right. Advance in batches of 50 steps and compare different random walks. The walls reflect particles and the center line is permeable.",
    fields: [["Maximum step per axis", 2, 30, 15, 1]],
    draw([jump], state, action) {
      state.points ??= Array.from({ length: 240 }, () => [
        Math.random() * 210,
        Math.random() * 250,
      ]);
      state.t ??= 0;
      if (action === "step") {
        for (let i = 0; i < 50; i++)
          state.points = move(state.points, 2 * jump);
        state.t += 50;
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
              (i < 2 ? txt(x, 30, a[i]) : "") +
              (i % 2 === 0 ? txt(128, y + 6, b[i / 2]) : "")
            );
          })
          .join(""),
        `AA ${pairs.filter((s) => s === "AA").length * 25}% · Aa ${pairs.filter((s) => s === "Aa").length * 25}% · aa ${frequency * 100}%`,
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
