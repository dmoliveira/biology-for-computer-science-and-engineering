// The pond, clock, cell and foraging traces are illustrative.
// Only the flower measurements come from an observed population.
export function pondProfile(halfDepth, surface, loss, depth) {
  const at = (z) => {
    const light = 2 ** (-z / halfDepth);
    const gross = light * surface;
    return { depth: z, light, gross, loss, net: gross - loss };
  };
  return {
    rows: Array.from({ length: 13 }, (_, i) => at(i)),
    selected: at(depth),
    balance: surface >= loss ? halfDepth * Math.log2(surface / loss) : null,
  };
}

// Each value is an observation at the start of one tick. Its contribution
// appears in the next reading. The signal is in arbitrary display units.
export const messageTraces = [
  [4, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [4, 4, 4, 4, 4, 0, 0, 0, 0, 0, 0],
  [4, 4, 0, 0, 4, 4, 0, 0, 0, 0, 0],
];
export function messageHistory(trace, retained) {
  const signals = messageTraces[trace];
  let protein = 0;
  return signals.map((message, tick) => {
    const row = { tick, message, protein };
    protein = protein * (retained / 100) + message;
    return row;
  });
}

export function clockPeaks(period, start, intervals) {
  return Array.from({ length: intervals + 1 }, (_, cycle) => {
    const elapsed = period * cycle;
    const hour = start + elapsed;
    return {
      cycle,
      elapsed,
      day: Math.floor(hour / 24) + 1,
      local: hour % 24,
      shift: elapsed - 24 * cycle,
    };
  });
}

export function foragingRates(travel) {
  // Minutes 1 through 12 give 24, 22, ..., 2 units. Compare all
  // choices using the total time per trip, including travel.
  const rows = Array.from({ length: 12 }, (_, i) => {
    const duration = i + 1;
    const gain = duration * (25 - duration);
    return {
      duration,
      additional: 26 - 2 * duration,
      gain,
      rate: gain / (travel + duration),
    };
  });
  const best = Math.max(...rows.map((r) => r.rate));
  return {
    rows,
    best,
    departures: rows.filter((r) => r.rate === best).map((r) => r.duration),
  };
}

const growthReadings = [2, 3, 4, 5, 6, 7, 8, 9];
const allocations = [];
for (let a = 0; a < 5; a++)
  for (let b = a + 1; b < 6; b++)
    for (let c = b + 1; c < 7; c++)
      for (let d = c + 1; d < 8; d++) {
        const groupA = [a, b, c, d].map((i) => growthReadings[i]);
        const groupB = growthReadings.filter((v) => !groupA.includes(v));
        const mean = (arr) => arr.reduce((s, x) => s + x, 0) / arr.length;
        allocations.push({
          groupA,
          groupB,
          difference: mean(groupA) - mean(groupB),
        });
      }
// The inputs are distinct labelled observations. For repeated measurements,
// a permutation test must still count distinct assignments of the units.
export function randomization(choice, direction) {
  const observed = allocations[choice - 1];
  const extreme = [
    (x) => Math.abs(x) >= Math.abs(observed.difference),
    (x) => x >= observed.difference,
    (x) => x <= observed.difference,
  ][direction];
  const bins = Array.from({ length: 17 }, (_, index) => {
    const difference = index / 2 - 4;
    return {
      difference,
      count: allocations.filter((a) => a.difference === difference).length,
      extreme: extreme(difference),
    };
  });
  const count = bins.reduce((sum, b) => sum + (b.extreme ? b.count : 0), 0);
  return {
    ...observed,
    bins,
    count,
    total: allocations.length,
    probability: count / allocations.length,
  };
}

export const splits = ["AB | CD", "AC | BD", "AD | BC"];
export function scoreSplits(counts) {
  // For four tips and complete binary characters, each two-against-two
  // column costs one on its matching split and two on each other split.
  const total = counts.reduce((sum, n) => sum + n, 0);
  const rows = splits.map((split, i) => ({
    split,
    matching: counts[i],
    conflicting: total - counts[i],
    cost: 2 * total - counts[i],
  }));
  const minimum = Math.min(...rows.map((row) => row.cost));
  return {
    rows,
    minimum,
    winners: rows.filter((r) => r.cost === minimum).map((r) => r.split),
  };
}

export const irisSpecies = ["Setosa", "Versicolor", "Virginica"];
export const irisMeasures = [
  "Sepal length",
  "Sepal width",
  "Petal length",
  "Petal width",
];
export function readIris(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  if (
    header !==
      "sepal_length_cm,sepal_width_cm,petal_length_cm,petal_width_cm,species" ||
    lines.length !== 150
  )
    throw Error("Unexpected iris table");
  const labels = irisSpecies.map((name) => "Iris-" + name.toLowerCase());
  const rows = lines.map((line, i) => {
    const parts = line.split(",");
    const species = labels.indexOf(parts[4]);
    const values = parts.slice(0, 4).map(Number);
    if (
      parts.length !== 5 ||
      species === -1 ||
      values.some((v) => !Number.isFinite(v) || v <= 0 || v > 8)
    )
      throw Error("Unexpected flower measurement");
    return { number: i + 1, species, values };
  });
  if (
    labels.some((_, i) => rows.filter((row) => row.species === i).length !== 50)
  )
    throw Error("Unexpected iris group size");
  return rows;
}
export function irisThreshold(rows, measure, cutoff, target) {
  const groups = irisSpecies.map((species) => ({
    species,
    values: [],
    flagged: 0,
  }));
  let hits = 0,
    falseAlarms = 0,
    misses = 0,
    correctRejections = 0;
  const records = rows.map(({ number, species, values }) => {
    const value = values[measure],
      positive = value >= cutoff;
    const group = groups[species];
    group.values.push(value);
    if (positive) group.flagged++;
    if (species === target) {
      if (positive) hits++;
      else misses++;
    } else if (positive) falseAlarms++;
    else correctRejections++;
    return { number, species: group.species, value, positive };
  });
  return {
    groups,
    records,
    hits,
    falseAlarms,
    misses,
    correctRejections,
    recall: hits / (hits + misses),
    precision: hits + falseAlarms ? hits / (hits + falseAlarms) : null,
  };
}
