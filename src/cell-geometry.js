import {
  Group,
  Vector3,
  Color,
  BufferGeometry,
  Float32BufferAttribute,
  DoubleSide,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  CatmullRomCurve3,
  TubeGeometry,
  InstancedMesh,
  IcosahedronGeometry,
  Matrix4,
} from "three";
import { randomStream } from "./experiments.js";

const { sin, cos, sqrt, PI } = Math,
  TAU = 2 * PI;
const point = (...v) => new Vector3(...v);
const teal = 0x20796e,
  jade = 0x60b9a2,
  blue = 0x3a86ae,
  grape = 0x765198;

// Schematic dimensions in model coordinates. The open half faces positive Z.
// Named groups keep picking, isolation and screen labels attached to the meshes.
export function cellGeometry() {
  const root = new Group(),
    parts = new Map(),
    targets = [],
    resources = new Set(),
    materials = new Map();
  const random = randomStream(804);
  function organelle(id, xyz = [0, 0, 0]) {
    const g = new Group();
    g.position.set(...xyz);
    g.userData.part = id;
    root.add(g);
    if (!parts.has(id)) parts.set(id, []);
    parts.get(id).push(g);
    return g;
  }
  function mat(id, color, shaded = false, rough = 0.48) {
    const key = [id, color, shaded, rough].join(".");
    if (!materials.has(key)) {
      const m = new MeshStandardMaterial({
        color,
        vertexColors: shaded,
        side: DoubleSide,
        roughness: rough,
        metalness: 0.045,
      });
      m.userData = { part: id, base: m.color.clone() };
      materials.set(key, m);
    }
    return materials.get(key);
  }
  function add(g, geo, color, shaded = false, rough) {
    const mesh = new Mesh(geo, mat(g.userData.part, color, shaded, rough));
    mesh.userData.part = g.userData.part;
    resources.add(geo);
    targets.push(mesh);
    g.add(mesh);
    return mesh;
  }
  // Sample a parametric sheet. Most of the shapes use curved sheets rather
  // than spheres so folds and membrane edges remain visible from oblique views.
  function sheet(g, n, m, at, color, tone = () => 1) {
    const geo = new BufferGeometry(),
      xyz = [],
      tint = [],
      idx = [];
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const u = i / n,
          v = j / m,
          p = at(u, v);
        xyz.push(...p);
        const a = tone(u, v);
        tint.push(a, a, a);
        if (i < n && j < m) {
          const a = i * (m + 1) + j,
            b = a + m + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    geo.setAttribute("position", new Float32BufferAttribute(xyz, 3));
    geo.setAttribute("color", new Float32BufferAttribute(tint, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return add(g, geo, color, true);
  }
  function strand(g, coords, r, color, loop = false, detail = 7) {
    const curve = new CatmullRomCurve3(
      coords.map((p) => point(...p)),
      loop,
    );
    return add(
      g,
      new TubeGeometry(
        curve,
        Math.max(16, Math.round(coords.length * 1.31)),
        r,
        detail,
        loop,
      ),
      color,
    );
  }
  const sample = (n, fn, closed = false) =>
    Array.from({ length: n }, (_, i) => fn(i / (n - (closed ? 0 : 1))));
  function bead(g, location, r, color) {
    const b = add(
      g,
      new SphereGeometry(
        1,
        g.userData.part === "nucleus" ? 32 : 20,
        g.userData.part === "nucleus" ? 20 : 12,
      ),
      color,
      false,
      0.35,
    );
    b.position.set(...location);
    b.scale.set(...(Array.isArray(r) ? r : [r, r, r]));
    return b;
  }
  function beads(g, list, color, clickable = false) {
    if (!list.length) return;
    // Granules occupy only a few pixels. Smooth a shared 20-face mesh
    // with radial normals instead of tessellating 1,200 small spheres.
    const geo = new IcosahedronGeometry(1, 0);
    geo.setAttribute("normal", geo.getAttribute("position").clone());
    const mesh = new InstancedMesh(
      geo,
      mat(g.userData.part, color, false, 0.41),
      list.length,
    );
    mesh.userData.part = g.userData.part;
    list.forEach(([x, y, z, r], i) => {
      mesh.setMatrixAt(
        i,
        new Matrix4().makeScale(r, r, r).setPosition(x, y, z),
      );
    });
    resources.add(geo);
    resources.add(mesh);
    g.add(mesh);
    if (clickable) targets.push(mesh);
    return mesh;
  }
  const outline = (u, f, z) => {
    const a = u * TAU;
    const r =
      f *
      (1 + 0.042 * sin(a * 3 + 0.6) - 0.018 * cos(a * 5) + 0.014 * sin(a * 7));
    return [
      3.04 * r * cos(a),
      2.16 * r * sin(a),
      z + f * (0.065 * cos(2 * a) + 0.04 * sin(4 * a)),
    ];
  };
  const shell = organelle("membrane");
  const edge = (u) => 0.06 + 0.08 * sin(3 * TAU * u + 0.5);
  sheet(
    shell,
    96,
    32,
    (u, v) =>
      outline(u, sin((v * PI) / 2), -1.47 * cos((v * PI) / 2) + v * edge(u)),
    teal,
    (u, v) => 0.69 + 0.3 * v + 0.07 * sin(u * 100),
  );
  sheet(
    shell,
    96,
    30,
    (u, v) =>
      outline(
        u,
        0.963 * sin((v * PI) / 2),
        -1.4 * cos((v * PI) / 2) + v * edge(u),
      ),
    0xa9ddd0,
    (u, v) => 0.58 + 0.28 * sin(v * PI) + 0.13 * cos(u * 33 + v * 22) * v,
  );
  sheet(
    shell,
    96,
    4,
    (u, v) => outline(u, 0.963 + 0.037 * v, edge(u) + 0.026 * sin(v * PI)),
    jade,
  );
  for (const [f, col] of [
    [0.962, 0x439e8e],
    [1, 0x24776c],
  ])
    strand(
      shell,
      sample(100, (u) => outline(u, f, edge(u)), true),
      0.022,
      col,
      true,
    );
  for (const [f, c] of [
    [0.965, 0xb3efcd],
    [0.999, 0x78c6a4],
  ]) {
    beads(
      shell,
      sample(248, (u) => [...outline(u, f, edge(u) + 0.019), 0.025], true),
      c,
    );
  }
  // Small granules give depth to the cytoplasmic space. Leave the central
  // volume clear so particles are not drawn through the nucleus or stacks.
  const granules = [];
  for (let i = 0; i < 340; i++) {
    const f = 0.34 + 0.58 * sqrt(random()),
      u = random(),
      p = outline(u, f, -0.22 - random() * 0.88 * sqrt(1 - f * f));
    granules.push([...p, 0.012 + 0.033 * random()]);
  }
  beads(shell, granules, 0x6bb8a0);
  const filaments = [];
  for (let i = 0; i < 22; i++) {
    const start = random(),
      length = 0.08 + random() * 0.15,
      r = 0.52 + random() * 0.38;
    filaments.push(
      sample(20, (u) =>
        outline(
          start + u * length,
          r - 0.12 * sin(PI * u),
          -0.62 * sqrt(1 - r * r) - 0.08,
        ),
      ),
    );
  }
  filaments.forEach((pts, i) =>
    strand(shell, pts, 0.009, i % 2 ? 0x75b8a3 : 0x5ba498),
  );
  // Nucleus, envelope, porous rim, nucleolus and coiled chromatin.
  const nucleus = organelle("nucleus", [-0.68, 0.32, 0.02]);
  nucleus.rotation.set(-0.11, 0.13, -0.12);
  const nuclear = (u, r, z) => [
    0.975 * cos(TAU * u) * r,
    0.87 * sin(TAU * u) * r,
    z + 0.04 * sin(3 * TAU * u) * r,
  ];
  sheet(
    nucleus,
    80,
    28,
    (u, v) => nuclear(u, sin(1.86 * v), -0.86 * cos(1.86 * v)),
    grape,
    (u, v) => 0.7 + 0.23 * sin(4 * v) + 0.09 * cos(TAU * u * 13),
  );
  sheet(
    nucleus,
    88,
    16,
    (u, v) => nuclear(u, 0.964 * v, 0.18 * v * v - 0.04),
    0xc4a6d3,
    (u, v) => 0.64 + 0.23 * v + 0.095 * sin(9 * TAU * u + v * 10) * v,
  );
  strand(
    nucleus,
    sample(72, (u) => nuclear(u, 0.96, 0.24), true),
    0.053,
    0x9573b3,
    true,
  );
  strand(
    nucleus,
    sample(72, (u) => nuclear(u, 0.875, 0.234), true),
    0.022,
    0xd3afd9,
    true,
  );
  strand(
    nucleus,
    sample(72, (u) => nuclear(u, 1, 0.04), true),
    0.022,
    0x61488a,
    true,
  );
  const spots = sample(30, (u) => [...nuclear(u, 0.969, 0.268), 0.03], true);
  beads(nucleus, spots, 0x5a3c78);
  // Vary the loops and depth of loose chromatin in the cut plane.
  const wander = randomStream(3108);
  for (let i = 0; i < 6; i++) {
    const start = i / 6,
      a = wander() * TAU,
      b = wander() * TAU;
    strand(
      nucleus,
      sample(65, (u) => {
        const phase = 13 * u + a + sin(11 * u + b);
        const angle =
          start + 0.24 * u + 0.034 * sin(phase) + 0.019 * cos(34 * u + a);
        const r =
          0.582 +
          0.121 * cos(phase + b) +
          0.082 * sin(24 * u + b) +
          0.05 * sin(40 * u + a);
        return nuclear(
          angle,
          r,
          0.176 + 0.052 * sin(18 * u + a) + 0.031 * cos(17 * u + b),
        );
      }),
      0.015 + 0.005 * wander(),
      [0x764891, 0xa36eaf, 0x845994][i % 3],
    );
  }
  const center = bead(
    nucleus,
    [-0.1, 0.055, 0.23],
    [0.383, 0.338, 0.313],
    0x673d83,
  );
  center.rotation.z = 0.28;
  beads(
    nucleus,
    Array.from({ length: 85 }, () => {
      const t = random() * TAU,
        r = random() * 0.91;
      return [
        -0.1 + 0.37 * r * cos(t),
        0.055 + 0.33 * r * sin(t),
        0.23 + 0.312 * sqrt(1 - r * r),
        0.011 + random() * 0.017,
      ];
    }),
    0x9f73ac,
  );
  // Rough ER. Curved sacs share an envelope-side join. The dots represent
  // ribosomes on the cytosolic faces, enlarged to be identifiable.
  const er = organelle("er", [-0.68, 0.32, 0]);
  const ribosomes = [];
  for (let k = 0; k < 4; k++) {
    const erPoint = (u, v) => {
      const angle = 2.22 + k * 0.22 + u * (3.61 - 0.37 * k);
      const w = TAU * v;
      const r =
        1.08 +
        0.196 * k +
        0.048 * sin(angle * 4 + k * 0.5) +
        0.034 * sin(u * 14 + k) +
        0.074 * cos(w);
      return [
        1.06 * r * cos(angle),
        0.909 * r * sin(angle),
        0.045 +
          0.07 * sin(angle * 5 - k * 0.6) +
          0.3 * sin(w) +
          0.033 * cos(20 * u + k),
      ];
    };
    sheet(
      er,
      72,
      14,
      erPoint,
      [0x347fa3, 0x4294b4, 0x499ebe, 0x5eaecc][k],
      (u, v) => 0.6 + 0.39 * sin(PI * v + 0.37) + 0.09 * cos(TAU * u * 3),
    );
    strand(
      er,
      sample(68, (u) => erPoint(u, 0.25)),
      0.038,
      0x90cde0,
    );
    for (const end of [0, 1])
      bead(
        er,
        erPoint(end, 0.25).map((x, i) => (i === 2 ? x - 0.3 : x)),
        [0.078, 0.087, 0.295],
        blue,
      );
    for (let i = 0; i < 62; i++) {
      const [x, y, z] = erPoint(
        (i + random() * 0.5) / 62,
        0.03 + 0.4 * random(),
      );
      ribosomes.push([x, y, z + 0.035, 0.023 + 0.016 * random()]);
    }
  }
  beads(er, ribosomes, 0x214f79, true);
  for (let k = 0; k < 3; k++)
    strand(
      er,
      [
        [-0.31, -0.73, 0.05],
        [-0.35, -1.0, -0.01],
        [-0.66 - 0.23 * k, -1.12 - 0.07 * k, -0.1],
      ],
      0.048,
      blue,
    );
  // Golgi cisternae shown as flattened, gently curved sacs.
  const golgi = organelle("golgi", [1.23, -0.115, 0.04]);
  golgi.rotation.set(-0.52, 0.16, 0.33);
  const golgiColors = [0xb15b1a, 0xc5761a, 0xdf9225, 0xf0ac38, 0xf6bf50];
  for (let k = 0; k < 5; k++) {
    const shape = (u, v) => {
      const s = sin((u - 0.5) * PI),
        a = cos((u - 0.5) * PI),
        t = v * TAU;
      const length = 0.76 - 0.025 * k + 0.055 * sin(k * 1.89);
      return [
        s * length + 0.026 * k,
        0.203 * (k - 2) +
          0.23 * s * s +
          0.052 * sin(s * 3 + k * 0.37) +
          (0.064 + 0.084 * s ** 4) * a * cos(t),
        0.39 * a * sin(t) + 0.043 * sin(4 * s + k),
      ];
    };
    sheet(
      golgi,
      44,
      16,
      shape,
      golgiColors[k],
      (u, v) => 0.72 + 0.21 * cos(v * TAU) + 0.14 * sin(u * PI),
    );
    strand(
      golgi,
      sample(52, (u) => shape(u, 0.24)),
      0.029,
      0xffcd68,
    );
  }
  // The first vesicle represents outgoing cargo. Later instances illustrate
  // other positions in a route rather than measured transport distances.
  const vessels = [
    [2.28, 0.25, 0.18, 0.155],
    [0.426, 0.26, 0.33, 0.122],
    [0.47, -0.15, 0.13, 0.1],
    [1.83, 0.94, 0.12, 0.11],
    [2.44, 0.56, 0.07, 0.092],
    [2.22, -0.62, 0.06, 0.11],
    [0.39, 0.585, 0.03, 0.072],
    [2.13, 0.72, 0.12, 0.062],
    [1.42, -0.86, 0.07, 0.083],
  ];
  for (const [x, y, z, r] of vessels) {
    const ves = organelle("vesicle", [x, y, z]);
    bead(ves, [0, 0, 0], r, 0xd86b53);
    strand(
      ves,
      sample(
        26,
        (u) => [r * 0.91 * cos(TAU * u), r * 0.91 * sin(TAU * u), r * 0.4],
        true,
      ),
      r * 0.065,
      0xffb18a,
      true,
      6,
    );
  }
  // Mitochondrial cutaways show a rim plus rounded cristae alternating
  // from both sides of a bent profile. Shapes and counts are illustrative.
  function mito(position, angle, size, tilt = 0) {
    const g = organelle("mitochondrion", position);
    g.rotation.set(tilt, 0.09, angle);
    g.scale.setScalar(size);
    const bend = (x, y, z) => [
      x,
      y + 0.112 * (x * x * 2.3 - 0.47),
      z - 0.045 * x,
    ];
    const wall = (u, r, z) =>
      bend(0.685 * r * cos(TAU * u), 0.315 * r * sin(TAU * u), z);
    sheet(
      g,
      56,
      14,
      (u, v) => wall(u, sin(1.65 * v), -0.336 * cos(1.65 * v)),
      0xb34e27,
    );
    sheet(
      g,
      56,
      10,
      (u, v) => wall(u, 0.971 * v, 0.025 - 0.11 * (1 - v * v)),
      0xcd5722,
      (u, v) => 0.57 + 0.26 * v + 0.13 * sin(TAU * 8 * u) * v,
    );
    for (const [r, z, radius, c] of [
      [1, 0.033, 0.045, 0xeb8d37],
      [0.86, 0.03, 0.021, 0xffc969],
    ]) {
      strand(
        g,
        sample(52, (u) => wall(u, r, z), true),
        radius,
        c,
        true,
      );
    }
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.145 + 0.006 * cos(2 * i),
        h = 0.265 * sqrt(1 - (x / 0.596) ** 2);
      const side = i % 2 ? -1 : 1;
      strand(
        g,
        sample(17, (u) => {
          const a = u * PI;
          const depth = sin(a);
          const p =
            x - 0.037 * Math.tanh(3.9 * cos(a)) + 0.017 * sin(depth * 3.9 + i);
          const hRim = 0.27 * sqrt(1 - (p / 0.59) ** 2);
          return bend(
            p,
            side * (hRim - depth * h * (1.37 + 0.15 * sin(i * 3.9))),
            0.043 - 0.025 * depth,
          );
        }),
        0.023,
        0xffc25d,
      );
    }
  }
  mito([0.65, 1.304, 0.06], -0.39, 1.04, -0.1);
  mito([0.41, -1.305, -0.04], 0.22, 0.97, 0.26);
  mito([-2.13, -0.79, -0.13], -0.86, 0.75, -0.2);
  mito([1.74, -1.13, -0.24], 0.61, 0.72, 0.06);
  function highlight(key) {
    for (const m of materials.values()) {
      m.color.copy(m.userData.base);
      if (key && m.userData.part !== key)
        m.color.lerp(new Color(0x709789), 0.39).multiplyScalar(0.82);
      m.emissive
        .copy(m.userData.base)
        .multiplyScalar(m.userData.part === key ? 0.17 : 0);
    }
  }
  function dispose() {
    for (const r of resources) r.dispose();
    for (const m of materials.values()) m.dispose();
  }
  return { root, parts, targets, highlight, dispose };
}
