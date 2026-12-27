import { lessons, schedule } from "./study.js";
import life from "./scenarios/life.json" with { type: "json" };
import chemistry from "./scenarios/chemistry.json" with { type: "json" };
import cells from "./scenarios/cells.json" with { type: "json" };
import heredity from "./scenarios/heredity.json" with { type: "json" };
import energy from "./scenarios/energy.json" with { type: "json" };
import neural from "./scenarios/neural.json" with { type: "json" };
import physiology from "./scenarios/physiology.json" with { type: "json" };
import evolution from "./scenarios/evolution.json" with { type: "json" };
import ecology from "./scenarios/ecology.json" with { type: "json" };
import structure from "./scenarios/structure.json" with { type: "json" };
import systems from "./scenarios/systems.json" with { type: "json" };
import data from "./scenarios/data.json" with { type: "json" };
import plants from "./scenarios/plants.json" with { type: "json" };
import development from "./scenarios/development.json" with { type: "json" };
import senses from "./scenarios/senses.json" with { type: "json" };
import motion from "./scenarios/motion.json" with { type: "json" };
import conservation from "./scenarios/conservation.json" with { type: "json" };
import imaging from "./scenarios/imaging.json" with { type: "json" };
import microbes from "./scenarios/microbes.json" with { type: "json" };
import expression from "./scenarios/expression.json" with { type: "json" };
import rhythms from "./scenarios/rhythms.json" with { type: "json" };
import behavior from "./scenarios/behavior.json" with { type: "json" };
import inference from "./scenarios/inference.json" with { type: "json" };
import phylogeny from "./scenarios/phylogeny.json" with { type: "json" };

export const scenarios = {
  ...life,
  ...chemistry,
  ...cells,
  ...heredity,
  ...energy,
  ...neural,
  ...physiology,
  ...evolution,
  ...ecology,
  ...structure,
  ...systems,
  ...data,
  ...plants,
  ...development,
  ...senses,
  ...motion,
  ...conservation,
  ...imaging,
  ...microbes,
  ...expression,
  ...rhythms,
  ...behavior,
  ...inference,
  ...phylogeny,
};
export const scenarioMarks = [
  "Not yet tried",
  "Try again",
  "Solved · revisit",
  "Solved independently",
];
export const needsAnother = (mark) => mark === 1 || mark === 2;
export function scenarioStats(st, list = lessons) {
  const marks = list.map((l) => st.scenarios[l.id] || 0);
  return {
    total: marks.length,
    unseen: marks.filter((v) => v === 0).length,
    revisit: marks.filter(needsAnother).length,
    solved: marks.filter((v) => v >= 2).length,
    independent: marks.filter((v) => v === 3).length,
  };
}
export function recordScenario(
  st,
  id,
  right,
  first,
  review = false,
  now = Date.now(),
) {
  // Keep a past solve even if the learner now needs another independent attempt.
  const mark = st.scenarios[id] || 0;
  st.scenarios[id] = right ? (first ? 3 : 2) : mark >= 2 ? 2 : 1;
  if (review) schedule(st, id, right, now, true);
}
export function scenarioChoices(id, random = Math.random) {
  const q = scenarios[id],
    list = [q.correct, ...q.errors];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
