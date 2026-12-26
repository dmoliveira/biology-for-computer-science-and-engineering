# 🧭 LifeStack project workbook

[Course](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/) · [Six-term plan](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#plan) · [Discussion board](https://github.com/dmoliveira/biology-for-computer-science-and-engineering/discussions/categories/show-and-tell)

Each module gives you five weekly questions, a lab week and a project week. Here are starting cases for the twelve projects. Use a spreadsheet, a sketch or code. All numbers below are teaching examples. In each project, keep the first prediction, the surprising result and the revision together.

## 01 Map a living system

Draw boundaries around a leaf, a plant and its surroundings. Use a solid arrow for a transfer of matter and a dashed arrow for information. Light supplies energy. Label which arrows belong on a water budget and which would require a different unit.

Suppose roots take up 12 units of water per hour. Nine reach the leaves, where eight leave as vapor. Ignore every other transfer for one hour.

- **Check** that three units remain in the root and stem compartment and one in the leaves. At the whole-plant scale, the internal flow of nine disappears from the balance.
- **Extend** the model to eight hours. Identify the first assumption that makes a constant-rate projection implausible.
- **Submit** the three diagrams, a balance table and one question about a missing flow.

## 02 Build a molecule viewer

Open [Molecular geometry](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/molecule). Choose methane and rotate it until two points nearly overlap. Record the view angles. Sketch the structure as a graph, then write a second representation that retains position.

Take two vectors from the center of a tetrahedron toward its corners, (1,1,1) and (1,−1,−1). Their dot product is −1 and each has length √3. The cosine of their angle is −1/3.

- **Check** that the angle is approximately 109.5°. Apply the same rigid rotation to both vectors and repeat.
- **Extend** the comparison to the linear carbon dioxide model. Explain what you can infer from symmetry about its net dipole.
- **Submit** two views, a numerical angle check and one limitation of a ball-and-stick drawing.

## 03 Animate a crowded room

Use [Diffusion](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/diffusion). Choose three step sizes and write your expected ordering of mixing times. Define mixing before collecting results. One possible definition is the first three consecutive observations with the right share between 45% and 55%.

With this repository checked out, the following command runs the same reflecting-wall update from a deliberately concentrated starting point.

```bash
node --input-type=module <<'JS'
import { move } from './src/models.js'
let dots = Array.from({ length: 240 }, () => [100, 125])
for (let tick = 1; tick <= 1000; tick++) {
  dots = move(dots, 30)
  if (tick % 50 === 0) console.log(tick, dots.filter(([x]) => x >= 270).length)
}
JS
```

- **Check** that every point stays in bounds and the total remains 240. A right count of 120 is the long-run expectation, not a compulsory stopping value.
- **Extend** to ten independent runs and report the spread of first mixing times. Label runs that never reached your criterion.
- **Submit** an individual trajectory, an aggregate plot and a brief explanation of why they look different.

## 04 Test a probability tree

Use the [Inheritance grid](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/inheritance) with Aa and Aa. Draw one branch per possible contribution from each parent. Sample with replacement by drawing an integer from zero through three for each offspring.

- **Check** the expected genotype counts for 40 offspring. They are 10 AA, 20 Aa and 10 aa. Under complete dominance the two visible classes have expected counts of 30 and 10.
- **Extend** the same draws to a model where the heterozygote is visibly intermediate. Keep the random draws fixed while changing only the mapping.
- **Submit** the tree and a chart showing expected and observed counts for 4, 40 and 400 offspring. State why a small family is a weak test of a ratio.

## 05 Audit an energy budget

Start with 1,000 units of new plant biomass energy. Set the [energy pyramid](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/flow) to 40% and 25%. Make a table with columns for energy entering a transfer, energy added to consumer biomass and energy outside that next biomass pool.

- **Check** that 400 and then 100 units reach the next levels. The two remainders sum to 900. Adding 1,000, 400 and 100 as independent inputs would count energy repeatedly.
- **Extend** by separating uneaten material from heat. Give two different allocations compatible with the same transfer rates.
- **Submit** a balanced diagram and a paragraph about the extra evidence needed to distinguish those allocations.

## 06 Compare spike codes

Use [Spike train](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/signal). Set the threshold to 13. Compare inputs of 0.5, 1 and 2 model units per tick. The pre-spike update multiplies the previous value by 0.92 and adds the input.

- **Check** the limit without spiking by solving v = 0.92v + input. Inputs of 0.5 and 1 give limits of 6.25 and 12.5. An input of 2 gives 11 spikes in 100 ticks with this reset rule.
- **Extend** to two 100-tick sequences with different temporal patterns and the same count. Try shorter count windows.
- **Submit** a raster of spike times and the smallest window you found that separates the sequences.

## 07 Design a feedback dashboard

Use [Feedback controller](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/feedback). Keep the initial error at eight. Compare gains 0.5, 1 and 1.5. Define settling as staying within an absolute error of 0.5 through the end of the observation window.

- **Check** that immediate response at gain 0.5 produces 8, 4, 2, 1 and 0.5. Gain 1.5 gives the same magnitudes with alternating signs.
- **Extend** the comparison to a one-tick delay. Define peak overshoot relative to the target and label any trajectory that fails to settle.
- **Submit** all six traces with common axes. Describe one physical limit missing from the controller.

## 08 Compare two histories

In [Genetic drift](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/drift), use populations of 10 and 100. For each size, compare weights 1 and 1.1 using seeds 1 through 10. Begin each run with a dark fraction of one half. Each seed selects one repeatable stream of draws.

- **Check** that a population containing only one color stays that way. The model has no source of new colors.
- **Extend** to 100 seeds. Count how often dark tokens disappear by generation 40 under each condition. Report a fraction, its denominator and the full parameter set.
- **Submit** the histories and a counterexample to any claim that a single rising trajectory establishes selection.

## 09 Stress-test a food web

Represent grass, clover, grasshoppers, rabbits, a predator and decomposers as a directed graph. Orient every feeding edge from resource to consumer. Add a dead-material pool so an organism can contribute material without being eaten alive.

- **Check** a simple chain first. Removing grass from grass → rabbit → predator eliminates the only modeled food input to the rabbit.
- **Extend** with a clover → rabbit edge. Compare one scenario where clover can supply all missing energy and another where it cannot.
- **Submit** an adjacency list, two assumptions about edge capacities and one example of a conclusion a reachability algorithm cannot support.

## 10 Compare representations

Open [Contact maps](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/contacts). Read the six grid coordinates in [models.js](../src/models.js). Predict what will change between cutoffs of 1.1, 1.5 and 1.8 before touching the slider.

- **Check** that the unique pair counts are 6, 12 and 15. Count only the upper triangle. The two halves mirror each other.
- **Extend** by reflecting the chain and then translating it. Compare the distance matrices. Try two cutoffs that yield exactly the same contact map.
- **Submit** two distinct projected views with one unchanged contact matrix. Explain what orientation information the matrix discards.

## 11 Model recovery after a disturbance

Revisit the controller from project 7. Add a time step h to the immediate update so the next error equals (1 − h × gain) times the current error. Keep total simulated time fixed while changing h.

- **Check** that gain 1 and h = 1 gives zero after one step. With h = 0.5 there are two steps in the same time interval, giving a final error of 2 from an initial 8.
- **Extend** by halving the step repeatedly. Compare against 8 × exp(−t) at t = 1. Discuss why a numerical update and continuous dynamics can disagree.
- **Submit** a convergence table. When adding a delay, state whether you held the number of steps or the amount of physical time fixed.

## 12 Publish a reproducible field report

Download [the synthetic quarterly counts](../public/counts.csv). In [Held-out predictions](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/prediction), choose site D. Keep every row for D out of the training calculation. Compare a single mean with one mean per quarter.

```bash
node --input-type=module <<'JS'
import { sites, predict } from './src/models.js'
console.table(sites.map((_, i) => {
  const { baseline, error } = predict(i)
  return { heldOut: 'ABCDE'[i], baseline, seasonal: error, difference: error - baseline }
}))
JS
```

- **Check** that site D gives mean absolute errors of 2 and 4.875. A negative difference in the script favors the seasonal rule. Site C is a tie.
- **Extend** the project to ten synthetic sites and twelve months. Generate two sites with a different seasonal pattern, reserve them for the final evaluation and do not tune on them.
- **Submit** the generator, a data dictionary, the untouched evaluation rule, a plot of residuals and a statement about where the forecast might fail.

## Peer review and revision

Score each dimension from 0 to 2. Award zero for missing evidence, one for a partial explanation and two when another learner can verify the claim.

| Dimension | Evidence for two points |
| --- | --- |
| Biological reasoning | Links the observed result to a mechanism and explains one limit of the analogy. |
| Computation | States units, assumptions, inputs and a numerical or logical check. |
| Interpretation | Compares prediction with outcome and examines a plausible alternative. |
| Reproduction | Supplies the steps, data or seed and a labeled output. |

End your review with one change that could alter the conclusion. Save the original and revised versions. In the final portfolio, compare how you handled uncertainty in each year.
