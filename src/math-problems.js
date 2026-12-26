import { methods, problemsPerMethod } from "./methods.js";

// Four rounds revisit three different applications of each method. Keep the
// order stable so a problem number can be shared and progress can be restored.
const rounded = (x) => Number(x.toFixed(8));
function problem(prompt, unit, value, lead, calculation) {
  const answer = rounded(value);
  return {
    prompt,
    unit,
    value: answer,
    lead,
    steps: calculation + " = " + answer + " " + unit + ".",
  };
}
const sets = {
  scale(k, kind) {
    const size = 4 + k,
      pixels = 12 + 3 * k;
    if (kind === 0)
      return problem(
        `A ${size} mm scale bar spans 40 pixels. A straight vein spans ${pixels} pixels at that scale. How long is it?`,
        "mm",
        (size * pixels) / 40,
        "Divide the length of the scale bar by its pixel count, then scale the vein.",
        `(${size} ÷ 40) × ${pixels}`,
      );
    if (kind === 1) {
      const side = (k + 1) / 10,
        count = 25 * (k + 2);
      return problem(
        `A segmented patch contains ${count} square pixels. Each pixel has side ${side} mm. What is the projected area?`,
        "mm²",
        count * side ** 2,
        "Find the area of a single pixel before multiplying.",
        `${count} × ${side}²`,
      );
    }
    return problem(
      `The edge of a model cell grows from 2 µm to ${2 * (k + 2)} µm. It stays cubical. By what factor does volume increase?`,
      "times",
      (k + 2) ** 3,
      "Find the ratio of final to initial edge length. Volume uses three dimensions.",
      `(${2 * (k + 2)} ÷ 2)³`,
    );
  },
  rates(k, kind) {
    const a = 4 + 2 * k;
    if (kind === 0)
      return problem(
        `An ideal sensor counts ${a} spikes in 250 ms. What rate does that window represent?`,
        "spikes per second",
        a / 0.25,
        "Convert milliseconds to seconds before dividing.",
        `${a} ÷ (250 ÷ 1,000)`,
      );
    if (kind === 1)
      return problem(
        `An ant walks ${3 * a} cm in 3 s, rests for 2 s and walks ${a} cm in 3 s. What is its mean speed over the entire interval?`,
        "cm/s",
        a / 2,
        "Include the pause in elapsed time, with zero distance.",
        `(${3 * a} + ${a}) ÷ (3 + 2 + 3)`,
      );
    return problem(
      `A leaf loses ${5 * a} mg of water in 5 minutes at a steady rate. How much does it lose in an hour at that rate?`,
      "mg",
      60 * a,
      "Find milligrams per minute and convert to the total over 60 minutes.",
      `(${5 * a} ÷ 5) × 60`,
    );
  },
  percent(k, kind) {
    const a = 8 + 2 * k;
    if (kind === 0)
      return problem(
        `A field survey revisits 40 marked trees. Exactly ${a} have fruit. What percentage have fruit?`,
        "%",
        a * 2.5,
        "Use all 40 trees as the denominator.",
        `100 × ${a} ÷ 40`,
      );
    if (kind === 1)
      return problem(
        `An image mask covered 20% of a tile and now covers ${20 + a}%. How many percentage points has coverage gained?`,
        "percentage points",
        a,
        "Subtract the percentages directly for a change in points.",
        `${20 + a} − 20`,
      );
    return problem(
      `An image mask covered 20% of a tile and now covers ${20 + a}%. What is the relative increase in coverage, as a percentage of the original coverage?`,
      "%",
      a * 5,
      "Divide the difference by the original 20%, then express that fraction as a percentage.",
      `100 × (${20 + a} − 20) ÷ 20`,
    );
  },
  balance(k, kind) {
    const a = 5 + k * 3;
    if (kind === 0)
      return problem(
        `A tree begins a day with 32 model carbon units in storage. It gains 9 units and uses ${a} units. What is its final stock?`,
        "units",
        32 + 9 - a,
        "Combine the starting amount with a positive gain and negative use.",
        `32 + 9 − ${a}`,
      );
    if (kind === 1)
      return problem(
        `A model organism takes in ${a} J and transfers 13 J to its surroundings in one interval. What is the signed change in its stored energy?`,
        "J",
        a - 13,
        "Incoming energy counts positively. The direction of the net change matters.",
        `${a} − 13`,
      );
    return problem(
      `A tank begins with 20 L and ends with 24 L after receiving ${a} L. How much water left the tank?`,
      "L",
      20 + a - 24,
      "Rearrange the balance for the unknown outflow. The volume increased by four litres.",
      `20 + ${a} − 24`,
    );
  },
  products(k, kind) {
    const a = 2 + k;
    if (kind === 0)
      return problem(
        `A force of ${a * 10} N acts on a limb with a 6 cm perpendicular moment arm. Find the torque magnitude in N·m.`,
        "N·m",
        a * 10 * 0.06,
        "Convert 6 cm to metres. Multiply that distance by the force.",
        `${10 * a} × 0.06`,
      );
    if (kind === 1)
      return problem(
        `A load of ${a * 10} N has a 12 cm perpendicular arm. An opposing muscle has a 3 cm perpendicular arm. What muscle force balances the load?`,
        "N",
        40 * a,
        "Match opposing torque magnitudes. Both arms use the same unit.",
        `${10 * a} × 12 ÷ 3`,
      );
    return problem(
      `A model gas flux of 16 units per second is proportional to area times a pressure difference. The area increases by a factor of ${a} and the pressure difference falls to one quarter. What is the new flux?`,
      "units per second",
      4 * a,
      "Multiply the original rate by both scaling factors.",
      `16 × ${a} × 0.25`,
    );
  },
  powers(k, kind) {
    const a = 2 + k;
    if (kind === 0)
      return problem(
        `A model starts with one cell. Every cell divides in two once per round, with no losses. How many cells are present after ${a} complete rounds?`,
        "cells",
        2 ** a,
        "The count doubles once in each round.",
        `2 raised to ${a}`,
      );
    if (kind === 1)
      return problem(
        `A detector signal halves every 4 s. It starts at 128 units. What is its value after ${a * 4} s?`,
        "units",
        128 / 2 ** a,
        "Find how many half-lives elapse. Divide by two that many times.",
        `128 ÷ (2 raised to ${a})`,
      );
    return problem(
      `A sensor can record ${2 ** a + 1} distinct states. What is the fewest bits per reading for a fixed-width binary code?`,
      "bits",
      a + 1,
      "Test increasing whole powers of two until capacity covers all the states.",
      `${a} bits store only ${2 ** a} states. The next whole bit count is ${a} + 1`,
    );
  },
  counting(k, kind) {
    const a = k + 3;
    if (kind === 0)
      return problem(
        `A model chain contains ${5 * a} nodes connected consecutively with no closing link. How many links does it have?`,
        "links",
        5 * a - 1,
        "Each node after the first adds one link.",
        `${5 * a} − 1`,
      );
    if (kind === 1)
      return problem(
        `A food web shows ${a} plant species. Each feeds both of two herbivores, and both herbivores feed one shared predator. How many two-edge paths start at any plant and end at that predator?`,
        "paths",
        a * 2,
        "For each plant, count the two possible middle nodes before summing.",
        `${a} × 2 × 1`,
      );
    return problem(
      `An undirected contact map shows ${a * 6} marked cells outside the main diagonal. Each pair is marked once in each triangle. How many distinct contacts are shown?`,
      "contacts",
      3 * a,
      "Count only one of the two mirror triangles.",
      `${a * 6} ÷ 2`,
    );
  },
  sets(k, kind) {
    const a = k + 2;
    if (kind === 0)
      return problem(
        `Bird lists from two sites contain 10 and 8 species, with ${a} species in common. How many distinct species occur across the two lists?`,
        "species",
        18 - a,
        "After summing the lists, remove one copy of each shared species.",
        `10 + 8 − ${a}`,
      );
    if (kind === 1)
      return problem(
        `Two patches share ${a} plant species and together contain 10 distinct species. What is their Jaccard similarity on the 0 to 1 scale?`,
        "index units",
        a / 10,
        "Divide the intersection count by the number of distinct species overall.",
        `${a} ÷ 10`,
      );
    return problem(
      `Flowering spans days [8,22) and pollinator activity spans [${a + 8},26). The first day counts and the ending day is excluded. How long do the windows overlap?`,
      "days",
      22 - 8 - a,
      "Take the earlier ending day minus the later starting day.",
      `22 − ${a + 8}`,
    );
  },
  steps(k, kind) {
    const a = k + 2;
    if (kind === 0)
      return problem(
        `A store gains ${a} units per day and loses 25% of its starting stock each day. At what stock are these daily changes equal?`,
        "units",
        a * 4,
        "Set the daily loss, 0.25 times the stock, equal to the daily gain.",
        `${a} ÷ 0.25`,
      );
    if (kind === 1)
      return problem(
        `A controller subtracts 1.5 times the current error at each step. Starting at +${a * 4}, what is the signed error after three steps?`,
        "units",
        -a * 0.5,
        "The multiplier per step is 1 − 1.5. Keep track of the sign through three updates.",
        `${4 * a} × (−0.5)³`,
      );
    return problem(
      `A store obeys dx/dt = −0.2x per hour. Starting at ${10 * a} units, what does one forward Euler step of 0.5 hours predict?`,
      "units",
      9 * a,
      "Take the initial rate times the time step and add it to the starting value.",
      `${10 * a} × (1 − 0.2 × 0.5)`,
    );
  },
  averages(k, kind) {
    const a = k + 2;
    if (kind === 0)
      return problem(
        `Three seeds have mean mass ${a} mg. One other seed weighs ${a + 8} mg. What is the mean across all four seeds?`,
        "mg",
        a + 2,
        "Recover total mass for the group of three. Add the remaining mass and divide by four.",
        `(3 × ${a} + ${a + 8}) ÷ 4`,
      );
    if (kind === 1)
      return problem(
        `The mean leaf widths on two trees are ${a} cm and 10 cm. The sample sizes are 8 and 2, but each tree gets equal weight. What is the mean of the two tree means?`,
        "cm",
        (a + 10) / 2,
        "The averaging units are trees. Use the two reported means once each.",
        `(${a} + 10) ÷ 2`,
      );
    return problem(
      `Here are six counts in increasing order, 0, 1, ${a}, ${a + 3}, 13 and 40. What is their median?`,
      "counts",
      a + 1.5,
      "Locate the central two counts and take their mean.",
      `(${a} + ${a + 3}) ÷ 2`,
    );
  },
  chance(k, kind) {
    const p = 20 * (k + 1);
    if (kind === 0)
      return problem(
        `A bird is present. Detection has a ${p}% chance on each of two independent visits. What is the chance of missing it both times, as a percentage?`,
        "%",
        100 * (1 - p / 100) ** 2,
        "Find the chance of missing once. Multiply that probability by itself for two visits.",
        `100 × (1 − ${p}/100)²`,
      );
    if (kind === 1)
      return problem(
        `A model flower has a ${p}% chance of pollination. Given pollination, the chance of setting fruit is 75%. No fruit forms without pollination. What is the overall chance of fruit, in percent?`,
        "%",
        p * 0.75,
        "The fraction that is pollinated must be multiplied by a conditional probability.",
        `100 × (${p}/100) × 0.75`,
      );
    return problem(
      `A sensor has an independent ${p}% chance of detecting a present animal on each of two visits. What is the chance of at least one detection, in percent?`,
      "%",
      100 * (1 - (1 - p / 100) ** 2),
      "First find the chance of two misses. Subtract it from one, then convert to percent.",
      `100 × (1 − (1 − ${p}/100)²)`,
    );
  },
  errors(k, kind) {
    const a = k + 1;
    if (kind === 0)
      return problem(
        `A model predicts ${4 + a} leaves for each of three plants. Counts are 4, 6 and 8. What is the mean signed error, using prediction minus observation?`,
        "leaves",
        a - 2,
        "The mean signed error equals the mean prediction minus the mean observation.",
        `${4 + a} − (4 + 6 + 8) ÷ 3`,
      );
    if (kind === 1)
      return problem(
        `A canopy model has signed errors of −${a}, 0, +${a + 2} and +2 cm. What is the mean absolute error?`,
        "cm",
        (2 * a + 4) / 4,
        "All four magnitudes count, including zero.",
        `(${a} + 0 + ${a + 2} + 2) ÷ 4`,
      );
    return problem(
      `A tracker has distance errors of 0, 0, 0 and ${2 * a + 2} mm. What is the root mean square error?`,
      "mm",
      a + 1,
      "Square each error, average the four squares and take the square root.",
      `√(${2 * a + 2}² ÷ 4)`,
    );
  },
};
export function mathProblem(id, index) {
  if (
    !Object.hasOwn(methods, id) ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= problemsPerMethod
  )
    return;
  return sets[id](Math.floor(index / 3), index % 3);
}
