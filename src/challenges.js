// All fixtures are teaching examples. Functions return a single value and use no browser APIs.
export const challenges = {
  life: {
    title: "Balance the water ledger",
    concept: "Arithmetic",
    name: "stored",
    params: "intake, transfer, loss",
    prompt:
      "Roots take in water, pass some to the leaves, and the leaves release vapor. All three inputs are amounts in grams over the same hour. Return the change in stored water across the whole plant, including negative changes.",
    hint: "Add the changes in the two compartments. A transfer is subtracted in one equation and added in the other.",
    starter:
      "const rootChange = intake - transfer;\n// Finish the balance for the leaves.",
    solution:
      "const rootChange = intake - transfer;\nconst leafChange = transfer - loss;\nreturn rootChange + leafChange;",
    explain:
      "A model with a different internal transfer should give the same net change. A negative result means the plant drew on stored water.",
    extend:
      "What additional measurements would let you recover both compartments from the net change?",
    cases: [
      [[12, 9, 8], 4],
      [[12, 5, 8], 4],
      [[0, 2, 3], -3],
      [[10, 10, 10], 0],
    ],
  },
  chemistry: {
    title: "Recover a bond angle",
    concept: "Vector geometry",
    name: "angle",
    params: "u, v",
    prompt:
      "Two nonzero three-component vectors point from the same central atom toward two neighbors. Return their smaller angle in degrees from 0 to 180. Keep full precision.",
    hint: "Divide the dot product by the product of the two lengths. Math.acos returns radians. Clamp its input to the interval from −1 to 1 to absorb rounding.",
    starter:
      "const dot = u[0]*v[0] + u[1]*v[1] + u[2]*v[2];\n// Normalize and convert to degrees.",
    solution:
      "const dot = u.reduce((s, x, i) => s + x*v[i], 0);\nconst c = dot / (Math.hypot(...u) * Math.hypot(...v));\nreturn Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;",
    explain:
      "Length cancels when both directions are normalized. Methane’s ideal tetrahedral geometry gives an angle close to 109.47 degrees.",
    extend:
      "Can you construct two different sets of vectors with the same projection but different angles?",
    cases: [
      [
        [
          [1, 0, 0],
          [0, 2, 0],
        ],
        90,
      ],
      [
        [
          [2, 0, 0],
          [-3, 0, 0],
        ],
        180,
      ],
      [
        [
          [1, 1, 1],
          [1, -1, -1],
        ],
        109.47122063449069,
      ],
      [
        [
          [0, 0, 3],
          [0, 0, 2],
        ],
        0,
      ],
    ],
  },
  cells: {
    title: "Detect sustained mixing",
    concept: "State and loops",
    name: "mixedAt",
    params: "fractions",
    prompt:
      "An array gives the fraction of particles on the right at successive observations. Return the zero-based index of the third consecutive reading between 0.45 and 0.55 inclusive, as soon as it occurs. Return −1 if it never occurs.",
    hint: "Count a run one reading at a time. Reset the counter when a reading is outside the interval.",
    starter:
      "let run = 0;\nfor (let i = 0; i < fractions.length; i++) {\n  // Check the reading and update run.\n}\nreturn -1;",
    solution:
      "let run = 0;\nfor (let i = 0; i < fractions.length; i++) {\n  const f = fractions[i];\n  run = f >= 0.45 && f <= 0.55 ? run + 1 : 0;\n  if (run === 3) return i;\n}\nreturn -1;",
    explain:
      "One crossing of the halfway mark is weak evidence for mixing. Even a sustained run only checks your chosen spatial split.",
    extend:
      "Find a starting arrangement that passes this test while leaving large empty regions.",
    cases: [
      [[[0.45, 0.5, 0.55]], 2],
      [[[0.5, 0.5, 0.56, 0.49, 0.51, 0.5, 0.52]], 5],
      [[[0.2, 0.46, 0.48]], -1],
      [[[]], -1],
    ],
  },
  heredity: {
    title: "Read a probability tree",
    concept: "Independent events",
    name: "oneCopy",
    params: "p, q",
    prompt:
      "In a two-copy flower model, the parents independently pass a marked copy with probabilities p and q. Return the probability that an offspring receives exactly one marked copy.",
    hint: "There are two disjoint paths. A marked contribution can come from either parent, provided the other contributes an unmarked copy.",
    starter: "const fromFirstOnly = p * (1 - q);\n// Add the second path.",
    solution:
      "const fromFirstOnly = p * (1 - q);\nconst fromSecondOnly = (1 - p) * q;\nreturn fromFirstOnly + fromSecondOnly;",
    explain:
      "Adding p and q without subtracting the double-marked outcome twice would count events outside the target class.",
    extend:
      "Would two parents with the same visible trait necessarily have the same probability of passing a marked copy?",
    cases: [
      [[0.5, 0.5], 0.5],
      [[1, 1], 0],
      [[0, 1], 1],
      [[0.2, 0.7], 0.62],
    ],
  },
  energy: {
    title: "Follow energy across transfers",
    concept: "Products",
    name: "remaining",
    params: "start, fractions",
    prompt:
      "Begin with start units of biomass energy. Each entry in fractions is the share of the current pool reaching the next level. Return the amount in the final level. An empty list means no transfers.",
    hint: "Each fraction acts on what is left at that point. Start a running product with the original input.",
    starter:
      "let pool = start;\nfor (const f of fractions) {\n  // Move to the next pool.\n}\nreturn pool;",
    solution:
      "let pool = start;\nfor (const f of fractions) pool *= f;\nreturn pool;",
    explain:
      "Each level receives a fraction of the previous level. This model cannot tell heat, uneaten material and other destinations apart.",
    extend:
      "Record each remainder separately. Can you show that their sum plus the last pool equals the starting amount?",
    cases: [
      [[1000, [0.4, 0.25]], 100],
      [[150, [0.5, 0, 0.9]], 0],
      [[23, []], 23],
      [[8, [1, 0.25, 0.25]], 0.5],
    ],
  },
  neural: {
    title: "Count threshold crossings",
    concept: "Discrete simulation",
    name: "spikes",
    params: "inputs, threshold",
    prompt:
      "Start a model neuron at zero. At each tick, multiply the previous value by 0.92 and add the current input. If the value reaches or exceeds the threshold, count one spike and immediately reset to zero. Return the total count.",
    hint: "Update the value before comparing it. Carry no leftover input across a spike in this model.",
    starter:
      "let value = 0, count = 0;\nfor (const input of inputs) {\n  // Integrate, test and reset.\n}\nreturn count;",
    solution:
      "let value = 0, count = 0;\nfor (const input of inputs) {\n  value = 0.92 * value + input;\n  if (value >= threshold) { count++; value = 0; }\n}\nreturn count;",
    explain:
      "The leak makes the same inputs less effective when separated in time. Counting spikes loses their exact timing.",
    extend:
      "Create two input sequences with equal sums and different spike counts. Explain the difference.",
    cases: [
      [[[1, 1, 1, 1], 2], 1],
      [[[3, 0, 3, 0], 3], 2],
      [[[12, 0, 0], 3], 1],
      [[[1, 0, 1], 1.9], 0],
    ],
  },
  physiology: {
    title: "Measure settling time",
    concept: "Backward scan",
    name: "settledAt",
    params: "errors, tolerance",
    prompt:
      "Return the earliest zero-based index from which every remaining absolute error stays at or below the nonnegative tolerance. Use −1 for no observations or a trace that ends outside the band.",
    hint: "A trace may leave the band after entering. Scan backward from the end until you hit the last failure.",
    starter:
      "let first = -1;\n// Inspect the tail of the trace.\nreturn first;",
    solution:
      "let first = -1;\nfor (let i = errors.length - 1; i >= 0; i--) {\n  if (Math.abs(errors[i]) > tolerance) break;\n  first = i;\n}\nreturn first;",
    explain:
      "A late excursion invalidates earlier candidates. Each observation is visited at most once. A finite trace only establishes settling through the measured window.",
    extend:
      "Try doubling the observation interval. Which excursions could disappear from your record?",
    cases: [
      [[[8, -4, 2, -1, 0.5], 0.5], 4],
      [[[0.2, -0.3, 0.8, 0.1, 0], 0.5], 3],
      [[[-0.5, 0.2], 0.5], 0],
      [[[0, 0, -1], 0.25], -1],
    ],
  },
  evolution: {
    title: "Estimate loss across runs",
    concept: "Sampling and denominators",
    name: "lossFraction",
    params: "lastCounts",
    prompt:
      "A list records the final count of dark tokens from each simulated history. A null value means the run has no observation. Return the share of observed runs ending at zero, or null if none were observed.",
    hint: "Keep zero. Filtering by truthiness would discard the very histories you need to count.",
    starter:
      "const observed = lastCounts.filter(n => n !== null);\n// Define the empty case before dividing.",
    solution:
      "const observed = lastCounts.filter(n => n !== null);\nif (observed.length === 0) return null;\nreturn observed.filter(n => n === 0).length / observed.length;",
    explain:
      "An observed absence and a missing observation carry different information. Excluding missing runs can still bias the comparison if failure to record depends on the outcome.",
    extend:
      "Bound the fraction when every missing run is counted first as a loss and then as a survival.",
    cases: [
      [[[0, 12, 0, null]], 2 / 3],
      [[[null, null]], null],
      [[[0, 0]], 1],
      [[[2, 3, 4]], 0],
    ],
  },
  ecology: {
    title: "Trace food-web reachability",
    concept: "Graph traversal",
    name: "reachable",
    params: "edges, source, target",
    prompt:
      "Each edge is [food, consumer]. Return true if a directed path leads from the source to the target, otherwise false. A node can reach itself. Handle cycles without visiting a node twice.",
    hint: "Use a queue or a stack and a Set of seen nodes. For each visited node follow only edges starting there.",
    starter:
      "const todo = [source];\nconst seen = new Set();\n// Follow outgoing edges until the stack is empty.\nreturn false;",
    solution:
      "const todo = [source];\nconst seen = new Set();\nwhile (todo.length) {\n  const food = todo.pop();\n  if (food === target) return true;\n  if (seen.has(food)) continue;\n  seen.add(food);\n  for (const [u, v] of edges) if (u === food) todo.push(v);\n}\nreturn false;",
    explain:
      "A visited set makes this traversal finite even with cycles. The result describes a possible route for energy, without proving that enough energy flows through it.",
    extend:
      "Build an adjacency list once. How does that change the work for repeated queries?",
    cases: [
      [
        [
          [
            ["grass", "rabbit"],
            ["rabbit", "fox"],
          ],
          "grass",
          "fox",
        ],
        true,
      ],
      [[[["grass", "rabbit"]], "rabbit", "grass"], false],
      [
        [
          [
            ["a", "b"],
            ["b", "a"],
          ],
          "a",
          "c",
        ],
        false,
      ],
      [[[], "leaf", "leaf"], true],
    ],
  },
  structure: {
    title: "Count unique spatial contacts",
    concept: "Pairwise distances",
    name: "contacts",
    params: "points, cutoff",
    prompt:
      "Given a list of three-dimensional points and a nonnegative cutoff, count unordered pairs of distinct indices whose Euclidean distance is at most the cutoff. A point never counts itself.",
    hint: "Use j = i + 1 for the inner loop. Compare squared distances to the square of the cutoff.",
    starter:
      "let count = 0;\nfor (let i = 0; i < points.length; i++) {\n  // Check only later points.\n}\nreturn count;",
    solution:
      "let count = 0;\nfor (let i = 0; i < points.length; i++) {\n  for (let j = i + 1; j < points.length; j++) {\n    let d2 = 0;\n    for (let k = 0; k < 3; k++) {\n      d2 += (points[i][k] - points[j][k]) ** 2;\n    }\n    if (d2 <= cutoff ** 2) count++;\n  }\n}\nreturn count;",
    explain:
      "Only the upper triangle is needed. Two points can be close in the projection yet far apart in depth.",
    extend:
      "Translate every coordinate by the same vector and repeat. Which other geometric changes preserve every count?",
    cases: [
      [
        [
          [
            [0, 0, 0],
            [1, 0, 0],
            [1, 1, 0],
          ],
          1,
        ],
        2,
      ],
      [
        [
          [
            [0, 0, 0],
            [0, 0, 3],
          ],
          1.5,
        ],
        0,
      ],
      [
        [
          [
            [3, 0, 0],
            [3, 0, 0],
          ],
          0,
        ],
        1,
      ],
      [[[[1, 2, 3]], 100], 0],
    ],
  },
  systems: {
    title: "Step through recovery",
    concept: "Numerical integration",
    name: "recover",
    params: "initial, gain, h, n",
    prompt:
      "The rate of change of an error is −gain times the current error. Return the error after n forward Euler steps of duration h, starting at initial. Both gain and h are positive and n is a nonnegative integer.",
    hint: "Use the error at the start of each step to compute the change. One step adds −h × gain × error.",
    starter:
      "let error = initial;\n// Repeat the update n times.\nreturn error;",
    solution:
      "let error = initial;\nfor (let k = 0; k < n; k++) {\n  error += -h * gain * error;\n}\nreturn error;",
    explain:
      "The discrete multiplier is 1 − h × gain. It can produce sign flips or growth even though the continuous model decays.",
    extend:
      "Hold elapsed time fixed. Compare the error of this approximation as you halve h and double n.",
    cases: [
      [[8, 1, 1, 1], 0],
      [[8, 1, 0.5, 2], 2],
      [[8, 1.5, 1, 3], -1],
      [[11, 2, 0.1, 0], 11],
    ],
  },
  data: {
    title: "Score a held-out site",
    concept: "Prediction error",
    name: "mae",
    params: "actual, predicted",
    prompt:
      "Two equal-length arrays hold observed counts and predictions for unseen quarters. Some observations are null. Return the mean absolute error across observed pairs, or null if no observation is available. All predictions are numbers.",
    hint: "Use Math.abs before adding a residual. Divide by the number of retained pairs.",
    starter:
      "let total = 0, pairs = 0;\nfor (let i = 0; i < actual.length; i++) {\n  // Handle missing observations here.\n}\nreturn null;",
    solution:
      "let total = 0, pairs = 0;\nfor (let i = 0; i < actual.length; i++) {\n  if (actual[i] === null) continue;\n  total += Math.abs(actual[i] - predicted[i]);\n  pairs++;\n}\nreturn pairs ? total / pairs : null;",
    explain:
      "An overestimate cannot cancel an underestimate in this score. The reported error has the same unit as the observations.",
    extend:
      "Give a forecast that beats a baseline on signed mean error and loses on mean absolute error.",
    cases: [
      [
        [
          [4, 6],
          [5, 5],
        ],
        1,
      ],
      [
        [
          [null, 0, 5],
          [100, 4, 4],
        ],
        2.5,
      ],
      [[[null], [0]], null],
      [
        [
          [7, 3, 2],
          [7, 3, 2],
        ],
        0,
      ],
    ],
  },
  plants: {
    title: "Choose a pore opening",
    concept: "Constrained search",
    name: "opening",
    params: "light, humidity, target, budget",
    prompt:
      "Test openings g of 0, 0.25, 0.5, 0.75 and 1 in that order. Light and humidity are fractions. Carbon gain is 12 × light × g / (0.5 + g). Water loss is 10 × g × (1 − humidity). Return the smallest opening meeting the carbon target without exceeding the water budget, or null.",
    hint: "Both limits are inclusive. A return statement inside the loop stops on the first feasible candidate.",
    starter:
      "for (const g of [0, 0.25, 0.5, 0.75, 1]) {\n  // Compute carbon and water for this g.\n}\nreturn null;",
    solution:
      "for (const g of [0, 0.25, 0.5, 0.75, 1]) {\n  const carbon = 12 * light * g / (0.5 + g);\n  const water = 10 * g * (1 - humidity);\n  if (carbon >= target && water <= budget) return g;\n}\nreturn null;",
    explain:
      "A failed search rules out only the candidates you tried. A finer grid might reveal a narrow feasible region between them.",
    extend:
      "Compare the coarsest grid with the continuous solution for a target of 5 and a budget of 3 at full light and 25% humidity.",
    cases: [
      [[1, 0.25, 6, 4], 0.5],
      [[1, 0.75, 7, 2], 0.75],
      [[0.5, 0.75, 6, 4], null],
      [[0, 0, 0, 0], 0],
    ],
  },
  development: {
    title: "Validate a lineage log",
    concept: "Sets and invariants",
    name: "liveCount",
    params: "events",
    prompt:
      "Start with one live cell named A. Each event [parent, left, right] replaces a live parent with two new daughter names. All names are strings. Return the final live count or −1 for a missing parent, a reused name or identical daughters.",
    hint: "Track both live cells and every name ever used. Deleting a parent from the live set does not free its name.",
    starter:
      "const live = new Set(['A']);\nconst seen = new Set(live);\nfor (const [parent, a, b] of events) {\n  // Validate before changing either set.\n}\nreturn live.size;",
    solution:
      "const live = new Set(['A']);\nconst seen = new Set(live);\nfor (const [parent, a, b] of events) {\n  if (!live.has(parent) || seen.has(a) || seen.has(b) || a === b) return -1;\n  live.delete(parent);\n  live.add(a).add(b);\n  seen.add(a).add(b);\n}\nreturn live.size;",
    explain:
      "A valid division raises the number of living cells by one and the number of historical identifiers by two. Counting events alone would miss a broken history.",
    extend:
      "Return the names of living cells with the depth of each in the tree. What additional state is needed?",
    cases: [
      [
        [
          [
            ["A", "B", "C"],
            ["C", "D", "E"],
          ],
        ],
        3,
      ],
      [
        [
          [
            ["A", "B", "C"],
            ["B", "A", "D"],
          ],
        ],
        -1,
      ],
      [[[["D", "E", "F"]]], -1],
      [[[["A", "B", "B"]]], -1],
    ],
  },
  senses: {
    title: "Measure apparent contrast",
    concept: "Sampling a signal",
    name: "contrast",
    params: "cycles, sensors, phase",
    prompt:
      "Sensor i reads 50 + 50 cos(2π × cycles × i / sensors + phase). The phase is in radians. Sample indices 0 through sensors − 1. Return the greatest reading minus the smallest. There is always at least one sensor.",
    hint: "Math.cos expects radians. Use two running extremes and update both for every sensor.",
    starter:
      "let lo = Infinity, hi = -Infinity;\n// Track the smallest and largest reading.\nreturn hi - lo;",
    solution:
      "let lo = Infinity, hi = -Infinity;\nfor (let i = 0; i < sensors; i++) {\n  const x = 50 + 50 * Math.cos(2 * Math.PI * cycles * i / sensors + phase);\n  lo = Math.min(lo, x);\n  hi = Math.max(hi, x);\n}\nreturn hi - lo;",
    explain:
      "Four sensors can all see the same phase of four cycles. A real pattern can therefore have almost no contrast in the sampled record.",
    extend:
      "For eight sensors and four cycles, sweep the phase. Does doubling the sensor count always rescue contrast?",
    cases: [
      [[4, 4, 0], 0],
      [[4, 8, 0], 100],
      [[4, 8, Math.PI / 2], 0],
      [[1, 3, 0], 75],
    ],
  },
  motion: {
    title: "Balance a joint",
    concept: "Trigonometry",
    name: "pull",
    params: "load, distance, arm, degrees",
    prompt:
      "A perpendicular load in newtons acts at distance cm from a pivot. A muscle pulls at radius arm cm with an angle from 0 to 90 degrees to the limb. Return the required force in newtons for static balance. For positive load and lengths, return null if the angle is zero.",
    hint: "The effective moment arm is arm × sin(angle). Math.sin expects radians. Keep both lengths in the same unit.",
    starter: "if (degrees === 0) return null;\n// Compute the effective arm.",
    solution:
      "if (degrees === 0) return null;\nconst effective = arm * Math.sin(degrees * Math.PI / 180);\nreturn load * distance / effective;",
    explain:
      "The ratio of lengths cancels the centimeters. As the angle shrinks, a larger force is needed for the same torque.",
    extend:
      "Add limb weight with its own lever arm. Which term in your expression changes?",
    cases: [
      [[10, 30, 6, 90], 50],
      [[10, 30, 6, 30], 100],
      [[20, 40, 8, 0], null],
      [[12, 3, 6, 90], 6],
    ],
  },
  conservation: {
    title: "Score species diversity",
    concept: "Normalized frequencies",
    name: "diversity",
    params: "counts",
    prompt:
      "Return the probability of drawing two different species with replacement from the observed individuals. The counts array contains nonnegative integers, one per species. If the sample is empty return null.",
    hint: "The probability of two draws from species i is its relative abundance squared. Add those probabilities and take the complement.",
    starter:
      "const total = counts.reduce((sum, n) => sum + n, 0);\n// Guard the empty sample first.",
    solution:
      "const total = counts.reduce((sum, n) => sum + n, 0);\nif (!total) return null;\nconst same = counts.reduce((s, n) => s + (n / total) ** 2, 0);\nreturn 1 - same;",
    explain:
      "The score rises as individuals are spread across more evenly represented species. The calculation describes the observed sample and makes no adjustment for missed species.",
    extend:
      "Which two very different communities could share this score but have no species in common?",
    cases: [
      [[[8, 2, 0, 0]], 0.32],
      [[[0, 1, 4, 5]], 0.58],
      [[[9, 0]], 0],
      [[[0, 0]], null],
    ],
  },
  imaging: {
    title: "Compare two masks",
    concept: "Intersection over union",
    name: "overlap",
    params: "reference, prediction",
    prompt:
      "Two equal-length arrays use 1 for wing and 0 for background. Return the number of pixels in both wing masks divided by the number in either mask. Return null when both masks are empty.",
    hint: "A pixel selected by both masks contributes once to each count. Correct background has no effect.",
    starter:
      "let both = 0, either = 0;\nfor (let i = 0; i < reference.length; i++) {\n  // Count agreement and coverage.\n}\nreturn null;",
    solution:
      "let both = 0, either = 0;\nfor (let i = 0; i < reference.length; i++) {\n  if (reference[i] && prediction[i]) both++;\n  if (reference[i] || prediction[i]) either++;\n}\nreturn either ? both / either : null;",
    explain:
      "Two masks can have exactly the same area and no common pixels. Reporting the overlap exposes this failure.",
    extend:
      "Create an image with many background pixels where pixel accuracy exceeds 95% but overlap is zero.",
    cases: [
      [
        [
          [1, 1, 0, 0],
          [0, 1, 1, 0],
        ],
        1 / 3,
      ],
      [
        [
          [0, 0],
          [0, 0],
        ],
        null,
      ],
      [
        [
          [1, 0],
          [0, 1],
        ],
        0,
      ],
      [
        [
          [0, 1, 1],
          [0, 1, 1],
        ],
        1,
      ],
    ],
  },
  microbes: {
    title: "A light reading at depth",
    concept: "Exponential decay",
    name: "lightAt",
    params: "surface, halfDepth, depth",
    prompt:
      "A sensor reads surface light in model units. Every halfDepth metres of descent halves the remaining light. Return the predicted light at depth metres. The half-depth is positive and the depth can include a fraction of it.",
    hint: "Compute the number of half-depths first. Use 0.5 raised to that power. At zero depth the factor must be one.",
    starter:
      "const intervals = depth / halfDepth;\n// Scale the surface measurement by the remaining fraction.\nreturn surface;",
    solution:
      "const intervals = depth / halfDepth;\nreturn surface * 0.5 ** intervals;",
    explain:
      "The model keeps a fixed fraction per metre. Its exponent can be fractional. Two equal depths in different waters can transmit very different amounts of light.",
    extend:
      "Find a pair of depths with a twofold light difference and a second pair with the same difference in light units. What makes those comparisons different?",
    cases: [
      [[80, 2, 0], 80],
      [[80, 2, 6], 10],
      [[24, 1, 2], 6],
      [[100, 4, 2], 50 * Math.sqrt(2)],
    ],
  },
  expression: {
    title: "Read a delayed signal",
    concept: "A running state",
    name: "lastReading",
    params: "inputs, retained",
    prompt:
      "A toy display starts at zero. Each input is a contribution in arbitrary units over one tick. At the next tick the display keeps a fraction retained of its old value and adds the new input. Return its final reading after all inputs. The retained fraction lies between 0 and 1.",
    hint: "For each value, multiply the previous reading by retained before adding the indicated contribution. An empty array leaves the initial reading unchanged.",
    starter:
      "let value = 0;\nfor (const v of inputs) {\n  // Update the reading.\n}\nreturn value;",
    solution:
      "let value = 0;\nfor (const v of inputs) {\n  value = retained * value + v;\n}\nreturn value;",
    explain:
      "Two equally large contributions can leave different final readings if they arrive at different times. This recurrence is a model of persistence in a measured signal.",
    extend:
      "Compare [4, 0] and [0, 4] with retention of one half. What additional observation would tell these histories apart?",
    cases: [
      [[[], 0.5], 0],
      [[[4, 4, 0, 0], 0.5], 1.5],
      [[[6, 0, 3], 0], 3],
      [[[1, 2, 3], 1], 6],
    ],
  },
  rhythms: {
    title: "Clock time after several cycles",
    concept: "Remainders and elapsed time",
    name: "peakHour",
    params: "first, period, intervals",
    prompt:
      "A free-running clock peaks at the hour given by first on day one. Its next peak is period hours later. After the given number of intervals, return the time of day as a number in [0, 24). Inputs are nonnegative. A result of 3.5 means 03:30.",
    hint: "Add the full elapsed duration before taking the remainder after division by 24. In JavaScript, % is the remainder operator.",
    starter:
      "const absolute = first + period * intervals;\n// Return the time on the 24-hour clock.\nreturn absolute;",
    solution:
      "const absolute = first + period * intervals;\nreturn absolute % 24;",
    explain:
      "Taking the remainder preserves the time of day while discarding the date. A sequence of clock hours alone can conceal the period.",
    extend:
      "Find two different periods that give the same clock time after twelve intervals. What extra field distinguishes them?",
    cases: [
      [[6, 23, 7], 23],
      [[23, 25, 1], 0],
      [[3, 23.5, 7], 23.5],
      [[8, 24, 0], 8],
    ],
  },
  behavior: {
    title: "Choose a departure time",
    concept: "Searching for a maximum",
    name: "departure",
    params: "gains, travel",
    prompt:
      "Each entry in a nonempty array gives the food gained in one successive minute of feeding. Travel takes a positive number of minutes between identical patches. Return the number of feeding minutes that maximizes total gain divided by feeding plus travel time. Break ties in favor of the earlier departure.",
    hint: "Accumulate the food one minute at a time. At index i the feeding duration is i + 1. Replace the best duration only when the new rate is strictly larger.",
    starter:
      "let total = 0, best = -Infinity, duration = 1;\nfor (let i = 0; i < gains.length; i++) {\n  total += gains[i];\n  // Compare the average with the best so far.\n}\nreturn duration;",
    solution:
      "let total = 0, best = -Infinity, duration = 1;\nfor (let i = 0; i < gains.length; i++) {\n  total += gains[i];\n  const rate = total / (travel + i + 1);\n  if (rate > best) {\n    best = rate;\n    duration = i + 1;\n  }\n}\nreturn duration;",
    explain:
      "The best stopping time depends on the objective. Including travel can make it worthwhile to stay through a lower-yield minute.",
    extend:
      "Compare the rule with one that stops at the first decrease. Find a sequence where a later recovery makes the first decrease misleading.",
    cases: [
      [[[10, 4, 1], 1], 1],
      [[[12, 9, 2], 2], 2],
      [[[8, 4, 1], 1], 1],
      [[[5, 1, 10], 3], 3],
    ],
  },
  inference: {
    title: "Count both tails",
    concept: "Comparisons and ties",
    name: "exactProbability",
    params: "differences, observed",
    prompt:
      "An array lists one difference of means for every equally likely assignment in a small study. The observed value is included. Return the fraction of assignments with absolute difference greater than or equal to the magnitude of observed. Count duplicate differences separately.",
    hint: "Use Math.abs on both numbers. Keep ties and divide by the length of the original array.",
    starter:
      "let extreme = 0;\nfor (const d of differences) {\n  // Count every result at least as extreme as observed.\n}\nreturn extreme / differences.length;",
    solution:
      "let extreme = 0;\nfor (const d of differences) {\n  if (Math.abs(d) >= Math.abs(observed)) extreme++;\n}\nreturn extreme / differences.length;",
    explain:
      "The denominator counts possible assignments. Several assignments can give one statistic. Under a no-effect model the fraction measures how often a result at least this extreme would occur.",
    extend:
      "What happens if you accidentally deduplicate the list? Construct a case where this changes the answer.",
    cases: [
      [[[-2, -1, 0, 1, 2], 2], 0.4],
      [[[-1, 0, 0, 1], 0], 1],
      [[[-3, -1, -1, 1, 1, 3], -1], 1],
      [[[-2, -2, 0, 0, 2, 2], -2], 2 / 3],
    ],
  },
  phylogeny: {
    title: "Score an evolutionary split",
    concept: "Character matrices",
    name: "splitCost",
    params: "columns, pairing",
    prompt:
      "Each column is an array of four 0 or 1 states in species order A, B, C, D. The pairing is a permutation of indices 0 to 3, with the first two forming one side of the tree and the last two the other. Return the sum of minimum changes. A constant column costs zero. A two-against-two pattern costs two if both pairs mix states. Every other nonconstant column costs one.",
    hint: "Read the states in pairing order. A constant column has four equal values. A mixed pair has two different values. Check both pairs before adding the cost.",
    starter:
      "let total = 0;\nfor (const col of columns) {\n  const [a,b,c,d] = pairing.map(i => col[i]);\n  // Account for a constant column or a change.\n}\nreturn total;",
    solution:
      "let total = 0;\nfor (const col of columns) {\n  const [a,b,c,d] = pairing.map(i => col[i]);\n  if (a === b && b === c && c === d) continue;\n  total += a !== b && c !== d ? 2 : 1;\n}\nreturn total;",
    explain:
      "Mixed states on both sides require at least one change on each side. A split consistent with a two-against-two pattern needs only one change on its central edge.",
    extend:
      "Run the same matrix through all three pairings. Give an example of a tie and explain what would happen if an unknown observation were recorded as zero.",
    cases: [
      [[[[0, 0, 1, 1]], [0, 1, 2, 3]], 1],
      [[[[0, 0, 1, 1]], [0, 2, 1, 3]], 2],
      [
        [
          [
            [1, 1, 1, 1],
            [0, 1, 0, 0],
          ],
          [0, 3, 1, 2],
        ],
        1,
      ],
      [
        [
          [
            [1, 1, 0, 0],
            [1, 0, 1, 0],
            [0, 1, 1, 0],
          ],
          [0, 2, 1, 3],
        ],
        5,
      ],
    ],
  },
};
export const functionText = (c, solution = false) =>
  "function " +
  c.name +
  "(" +
  c.params +
  ") {\n" +
  (solution ? c.solution : c.starter)
    .split("\n")
    .map((line) => "  " + line)
    .join("\n") +
  "\n}";
export const challengeProgress = (m, st) =>
  st.programs[m.id]?.passed
    ? "Tests passed"
    : st.programs[m.id]
      ? "In progress"
      : "Try code";
