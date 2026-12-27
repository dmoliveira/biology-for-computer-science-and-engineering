import { labs } from "./labs.js";
import { courseURL } from "./workbook.js";
export const guide = {
  scale: "What happens to exchange area when a cell doubles in size?",
  molecule: "Rotate a structure until a bond disappears in projection.",
  diffusion: "How quickly do particles spread across a boundary?",
  inheritance: "Compare possible outcomes for a single flower trait.",
  flow: "Follow the energy left after two transfers.",
  signal: "Find two signals that produce the same spike count.",
  feedback: "Can a delayed correction make an error grow?",
  circulation: "Which change makes the biggest difference to flow?",
  drift: "Compare repeated histories with different starting seeds.",
  seasons: "Can two seasonal peaks move out of step?",
  contacts: "Compare a folded shape with its distance graph.",
  euler: "When can a numerical step invent an oscillation?",
  prediction: "Test a forecast on a site it has never seen.",
  penguins: "Explore 344 observations and account for missing measurements.",
  leaf: "Can a leaf meet its carbon target on a dry day?",
  lineage: "Follow the identities of cells through a series of divisions.",
  sampling: "When do real stripes disappear between samples?",
  lever: "Balance a joint at different angles of pull.",
  diversity: "Do two communities with equal richness tell the same story?",
  pixels: "Trace an insect wing and compare the mask to a reference.",
  pond: "At what depth does photosynthesis balance respiration?",
  messages: "How long does a protein signal last after its message fades?",
  clock: "Follow a repeating peak across midnight.",
  foraging: "When does the next minute of feeding reduce the average gain?",
  shuffle:
    "Count all 70 possible assignments for a simulated group comparison.",
  iris: "How many flowers change classification when the cutoff moves?",
  trees: "Which evolutionary splits require the fewest changes?",
  ph: "How much does hydrogen ion activity change over a pH step?",
  osmosis: "Can wall pressure cancel the effect of dissolved particles?",
};
export function template(topic, m) {
  const base = "[" + m.title + "](" + courseURL + "#module/" + m.id + ")";
  const study = "[" + m.project + "](" + courseURL + "#project/" + m.id + ")";
  const lab =
    "[" + labs[m.lab].title + "](" + courseURL + "#lab/" + m.lab + ")";
  const lines = {
    "q-a": [
      base,
      "My question",
      "What I expected and why",
      "What I tried in " + lab,
      "The step I would like help with",
    ],
    "show-and-tell": [
      study,
      "My prediction and assumptions",
      "How to repeat the comparison in " + lab,
      "Results with units and a labeled figure",
      "One limitation or alternative explanation",
      "The part I would like someone to review",
    ],
    ideas: [
      base,
      "The concept I want to clarify",
      "My proposed example or interaction",
      "How a learner could test the idea",
      "Sources and uncertainties",
    ],
  };
  return (
    lines[topic].map((l, i) => (i ? "### " + l + "\n" : l)).join("\n\n") + "\n"
  );
}
export function reviewDays(st, now = Date.now()) {
  const days = new Map();
  const human = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  for (const { due: at } of Object.values(st.reviews).sort(
    (a, b) => a.due - b.due,
  )) {
    if (at <= now) continue;
    const day = human.format(new Date(at));
    days.set(day, (days.get(day) || 0) + 1);
  }
  return [...days];
}
