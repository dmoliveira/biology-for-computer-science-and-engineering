import { validateTrial } from "./trials.js";

// Invite a second look through a concept from a different module.
export const reflections = {
  life: [
    "plants-4",
    "Move the boundary from a whole fern to one leaf. Which transfer now needs to appear in the water budget? What would a change in humidity do to your estimate?",
  ],
  chemistry: [
    "structure-3",
    "Take one view of your molecule. Could two different bond angles give that projection? Describe the second view that would resolve the ambiguity.",
  ],
  cells: [
    "data-1",
    "If one dot crosses the room 30 times, how many independently moving dots have you observed? Revisit a conclusion you drew from a single trajectory.",
  ],
  heredity: [
    "evolution-3",
    "Two small families give very different counts. How would repeating your sampling help you tell chance variation from a change in the underlying probabilities?",
  ],
  energy: [
    "motion-4",
    "Turn one interval of your energy budget into a power estimate. Could equal energy totals hide a difference in the rate of work?",
  ],
  neural: [
    "senses-3",
    "Your decoder sees only the total spike count. Compare its blind spot with a row of light sensors that misses stripes. What detail would you measure next?",
  ],
  physiology: [
    "systems-6",
    "Suppose the trace alternates above and below the target. How could a smaller simulation step help separate a numerical effect from a delay in control?",
  ],
  evolution: [
    "data-3",
    "Two histories end with the same proportion of dark tokens. Which comparison would support unequal representation, and which competing explanation survives?",
  ],
  ecology: [
    "conservation-5",
    "Compare a feeding link with a movement corridor. If a directed path exists, what else would you need to estimate the amount that actually passes along it?",
  ],
  structure: [
    "imaging-3",
    "Imagine the chain was reconstructed from a blurred picture. Which pair lies closest to your contact cutoff? Explain how a small location error could change your graph.",
  ],
  systems: [
    "physiology-5",
    "Compare a simulated overshoot with the trace of a regulated variable. What would you have to measure to decide whether a delay explains both?",
  ],
  data: [
    "conservation-6",
    "Revisit a low count from one held-out site. Could fewer detections explain the error without a change in abundance? Describe a comparison that could distinguish the two.",
  ],
  plants: [
    "life-4",
    "A leaf loses more water than it takes in during one hour. What hidden stock could close the budget? How would you check whether that explanation could hold for a whole day?",
  ],
  development: [
    "imaging-6",
    "A single region in an image becomes two. What could a change in segmentation explain without a cell division? Name a second observation that would change your tree.",
  ],
  senses: [
    "neural-5",
    "Two stripe patterns give the same sensor readings. Compare this with two spike trains that have the same count. Which change in sampling would distinguish your patterns?",
  ],
  motion: [
    "life-3",
    "If every length doubles, which terms in the wing-loading calculation scale with area and which with volume? Identify one assumption an actual bird could violate.",
  ],
  conservation: [
    "data-1",
    "Would a second count at one reef tell you the same thing as a count at a new reef? Describe the uncertainty your choice leaves in the reserve comparison.",
  ],
  imaging: [
    "senses-3",
    "Could a thin wing edge fall between neighboring pixel centers? Compare the uncertainty from the sampling grid with the uncertainty from your threshold.",
  ],
};
export const portfolioYears = [1, 2, 3];
export const yearOf = (m) => Math.ceil(m.term / 2);
export const blankPortfolio = () => ({
  choices: {},
  entries: {},
  reflection: "",
});
export const portfolioLimit = 1500;
export const portfolioFields = {
  evidence: "Claim and evidence",
  revision: "What I would revise",
};
export const selectedCount = (p) => Object.keys(p.choices).length;

function record(v) {
  if (!v || typeof v !== "object" || Array.isArray(v))
    throw Error("Invalid portfolio data");
  return v;
}
function writing(v) {
  if (typeof v !== "string" || v.length > portfolioLimit)
    throw Error("Invalid portfolio response");
  return v;
}

// A replay is a deliberate snapshot, independent of later lab deletions.
// Rebuild its numeric controls from scratch. Never import a URL or arbitrary metadata.
export function readPortfolio(source, modules, labsFor) {
  const p = blankPortfolio();
  const find = (id) => {
    const m = modules.find((m) => m.id === id);
    if (!m) throw Error("Unknown portfolio project");
    return m;
  };
  const { choices, entries, reflection } = record(source);
  for (const [year, id] of Object.entries(record(choices))) {
    if (String(yearOf(find(id))) !== year)
      throw Error("Incorrect portfolio year");
    p.choices[year] = id;
  }
  for (const [id, entry] of Object.entries(record(entries))) {
    const m = find(id);
    record(entry);
    const copy = {};
    for (const field of Object.keys(portfolioFields))
      if (Object.hasOwn(entry, field)) copy[field] = writing(entry[field]);
    if (Object.hasOwn(entry, "trial")) {
      const { lab } = record(entry.trial);
      if (!labsFor(m).includes(lab)) throw Error("Trial outside the project");
      copy.trial = { lab, ...validateTrial(lab, entry.trial) };
    }
    p.entries[id] = copy;
  }
  p.reflection = writing(reflection);
  return p;
}
