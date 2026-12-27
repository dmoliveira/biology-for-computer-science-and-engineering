# 🧭 LifeStack project workbook

[Course](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/) · [Eight-term plan](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#plan) · [Discussion board](https://github.com/dmoliveira/biology-for-computer-science-and-engineering/discussions/categories/show-and-tell)

Each module pairs six lessons with lab investigations and a project. Use the first five weeks to build up the ideas, week six for the synthesis lesson and lab, and week seven to finish your project. Each term also offers a parallel elective. Use a spreadsheet, a sketch or code. The Palmer penguins and Iris datasets contain observations. Other numerical examples are illustrative. In each project, keep the first prediction, the surprising result and the revision together.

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

- **Check** that a population containing only one color stays that way. The model has no source of new colors. A cell lineage saved with this project offers a different comparison. Follow individual divisions in that tree and contrast them with changes in the population’s color frequency.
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

## 13 Balance a leaf budget

In [Leaf exchange](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/leaf), model a sunlit leaf on two days. Set light to 100% and use humidity values of 25% and 75%. Your leaf needs at least 6 carbon units while losing at most 4 water units per interval. Predict which day allows a wider range of pore openings.

The teaching rule uses opening fraction g, light fraction L and humidity fraction H. Carbon gain is 12Lg/(0.5 + g) and water loss is 10g(1 − H). These are illustrative units. The model leaves out temperature, wind, internal storage and carbon used in respiration.

- **Check** that at half opening and full light the carbon gain is 6. The water losses are 3.75 and 1.25. At full opening the drier day exceeds the budget.
- **Extend** the comparison to 50% light. Prove from the formula whether any allowed opening can still meet the carbon target.
- **Submit** a plot of feasible opening against humidity, two saved trials and an explanation of why maximizing a ratio alone can mislead.

## 14 Reconstruct a lineage

Begin with one cell A and the following ordered events. A divides into B and C. B divides into D and E. C divides into F and G. D divides into H and I. Assume the daughters equally share the parent’s volume and no material enters or leaves.

Open [Cell lineages](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/lineage) and step through the record. Compare a tree of all identities with a list of only the current cells. Circle the most recent common ancestor of E and I.

- **Check** that the current set is E, F, G, H and I. There are nine historical identifiers. The common ancestor is B. Starting with 800 volume units gives 200 each to E, F and G and 100 each to H and I.
- **Extend** the log with a missing frame. If two divisions occur in that gap, can a list of final cell sizes always recover which parent divided first? Give a counterexample.
- **Submit** a labeled tree, a table of current volume by step and a test that rejects a reused identifier.

## 15 Find a sampling illusion

In [Sampling and stripes](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/sampling), set the pattern to four cycles, the sensor count to four and phase to zero. Sensors sit at the left boundary of each equal interval on a repeating strip. Write the readings down before changing the sensor count.

For sensor i from 0 to N − 1, use intensity 50 + 50 cos(2πfi/N + φ). Here f counts full cycles across the strip and φ is the phase in radians. The control shows phase in degrees.

- **Check** that the four readings are all 100. A uniform bright field would yield the same result. At eight sensors and zero phase the values alternate between 100 and 0. At eight sensors and 90° phase they are all 50.
- **Extend** to nine and sixteen sensors. Find a pair of distinct frequencies that match at a lower sampling rate. Explain the effects of phase and the limits of point sensing for a real retina.
- **Submit** your two indistinguishable scenes, a sampling plan that separates them and one failed plan with an explanation.

## 16 Explain a wing and a lever

Use [Joint mechanics](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/lever) to balance a 10 N load 30 cm from a pivot with a perpendicular muscle pull 6 cm from the pivot. Make a prediction before changing the angle to 30°. Ignore limb weight.

For a second comparison, consider two hypothetical birds with the same proportions and density. One is twice as long as the other. At equal gravity, the first bird’s 4 N weight and 0.08 m² wing area scale differently.

- **Check** that the muscle force rises from 50 N to 100 N when the moment arm halves. The larger bird weighs 32 N and has 0.32 m² of wing. Wing loading rises from 50 to 100 N/m².
- **Extend** to a lever with limb weight of 6 N at 15 cm. For the birds, calculate the speed ratio at fixed lift coefficient and explain why a real bird might change that coefficient.
- **Submit** a torque diagram with units, two lab states and a short comparison of which quantities scale linearly and which do not.

## 17 Choose a pair of reserves

You can protect two of three fictional reefs. Counts for species a, b, c and d are A = [8,2,0,0], B = [5,5,0,0] and C = [0,1,4,5]. Use [Community diversity](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/diversity) to compare the sites one at a time. First choose a rule for what you value.

Compare richness, the probability of drawing two different species with replacement and the union of species from each pair of sites. Keep raw counts alongside your summaries.

- **Check** that the Gini–Simpson values are 0.32, 0.50 and 0.58. A and B together cover two species. Either paired with C covers four.
- **Extend** the survey with an uncertain observation of species d at A. Ask which pair would be preferable if a second population of that species were a priority. Include a possible cost of isolation.
- **Submit** your recommendation, the metric that most influenced it and a table showing whether your choice survives the revised survey. Explain what would justify changing it.

## 18 Measure a wing from pixels

In [Wing segmentation](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/pixels), inspect the synthetic wing, its underlying reference and the disagreement overlay. Pick three thresholds before reading their scores. Record false positives and false negatives as separate quantities.

The model uses square pixels of 0.1 mm per side. Dark pixels with intensities strictly below the cutoff are selected. The clean geometric reference marks the wing’s full outline, including its pale regions.

- **Check** your conversion on a 300-pixel mask. It covers 3 mm². For every threshold, the predicted count equals true positives plus false positives. The reference count equals true positives plus false negatives.
- **Extend** by changing the illumination. Freeze a threshold chosen on the original image and report its performance on the new one before making adjustments. Compare area estimates and spatial overlap.
- **Submit** annotated masks, a table of area and error rates and a recommendation about when a simple threshold becomes unreliable.

## 19 Find the depth of balance

Use [Light in a pond](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/pond) with a surface gain of 8 carbon units per hour and a respiratory loss of 2. Compare half-depths of 1 and 2 metres. Calculate the light fraction and the net balance at 0, 2, 4 and 6 metres in both profiles. A cell is stationary during each reading.

- **Check** that the balance occurs at 2 m in the first profile and 4 m in the second. At 4 m the two net rates are −1.5 and 0 units per hour.
- **Extend** by following a drifting cell that spends one hour at 0 m and one at 4 m in the second profile. Compare its gain with two hours at the mean depth. Explain the difference.
- **Submit** a plot with a labeled zero line, two reproducible trials and an explanation of how a change in respiratory loss could move the balance.

## 20 Explain a delayed signal

Use [RNA and protein signals](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/messages) with the short pulse. Start with a protein reading of zero. On each tick retain half of the current protein signal and add the current RNA reading to predict the next protein reading. Plot the two traces together. Repeat with 75% retention.

- **Check** that the first four protein readings after the start are 4, 6, 3 and 1.5 with 50% retention. With 75% retention they are 4, 7, 5.25 and 3.9375.
- **Extend** to the two-pulse example. Identify a time when the first pulse still contributes to the response to the second. Compare it with a model that has no persistence.
- **Submit** a table, one recurrence and a paragraph distinguishing persistence of the measured signal from a claim about the activity of a protein.

## 21 Track a drifting clock

Open [A free-running clock](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/clock). Start at 06:00 on day one. Compare periods of 23 and 25 hours for seven intervals. Record elapsed time and clock time for each peak. Draw a separate 24-hour reference and mark where the dates of the peaks differ from it.

- **Check** that after seven intervals the earlier rhythm peaks on day seven at 23:00 and the later rhythm on day eight at 13:00. Both are seven hours away from the reference in opposite directions.
- **Extend** to a rhythmic signal that reaches its midpoint at noon every day. Sketch a sampling schedule that reports only the midpoint and another that reveals the variation.
- **Submit** the peak table, a plot in elapsed hours and one example where discarding dates would give a misleading estimate of period.

## 22 Decide when to leave a patch

Use [Foraging and travel time](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/foraging) for a hummingbird visiting identical patches. Food gains per minute are 24, 22, 20 and so on down to 2 units. Compare travel times of 1, 3 and 9 minutes. First predict the best stay from the gain at one patch. Then calculate the rate for each complete trip.

- **Check** that four feeding minutes give the best rate for a one-minute journey and six for a three-minute journey. At nine minutes of travel, eight and nine feeding minutes both give eight units per minute.
- **Extend** by replacing the first two food gains with 8 and 4. Compare the first two stay lengths at one minute of travel. Explain what different tie rules would do.
- **Submit** a table of departure times with rates, a rule that handles ties and one behavior that a simple food budget leaves unexplained.

## 23 Test a difference in growth

Use [Randomization test](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/shuffle) with the two-sided comparison. Eight simulated plants have growth values from 2 through 9 mm. Four were assigned to each group. Explain why the choice of four for A determines B. Compare assignment 70 with assignment 35.

- **Check** that the mean differences are 4 and 2 mm. The corresponding counts at least as extreme are 2 of 70 and 24 of 70. State the no-effect assumption behind the calculation.
- **Extend** with [Iris measurements](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/iris). Compare the two cutoffs at 5 and 5.5 cm of petal length for virginica. Report detected flowers, misses and false alarms. Explain why the real species labels have a different origin from the simulated assignments. Use [the Iris data citation](https://github.com/dmoliveira/biology-for-computer-science-and-engineering/blob/main/public/data/iris.md) in your report.
- **Submit** the assignment distribution, a cutoff comparison with the dataset citation and a statement about the evidence you would need to generalize beyond either table.

## 24 Test a four-species tree

Use [Three possible trees](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/trees). Score four imaginary species for five characters in this order. Three columns are 0, 0, 1, 1 and two are 0, 1, 0, 1. Compare the cost of each possible split. Draw an unrooted tree and label the features that need two changes.

- **Check** that the scores for AB | CD, AC | BD and AD | BC are 7, 8 and 10. Removing one column favoring AB | CD gives scores of 6, 6 and 8.
- **Extend** by considering a sixth column, 0, 0, 0, 1. Explain its effect on every score. If D is an outgroup, mark where a root could be placed.
- **Submit** the original character table, scores before and after changing the evidence, and an explanation of whether each conclusion survives the change.

## Field study with real observations

Use the [penguins explorer](https://dmoliveira.github.io/biology-for-computer-science-and-engineering/#lab/penguins) and the [dataset notes](https://github.com/dmoliveira/biology-for-computer-science-and-engineering/tree/main/public/data). Start with body mass versus flipper length for all species. Write a prediction about how the relationship will change for Adélie alone.

- **Check** the plotted sample size against the selected total. Explain the two excluded rows and why requiring every field would remove nine additional observations.
- **Extend** by comparing Adélie on the three islands. Describe what the island and species table makes impossible to compare directly. Record the filters and units needed to reproduce each result.
- **Submit** two scatterplots, one descriptive conclusion, a reason it might not generalize and a complete data citation. Keep your report about this sample.

## Peer review and revision

Score each dimension from 0 to 2. Award zero for missing evidence, one for a partial explanation and two when another learner can verify the claim.

| Dimension | Evidence for two points |
| --- | --- |
| Biological reasoning | Links the observed result to a mechanism and explains one limit of the analogy. |
| Computation | States units, assumptions, inputs and a numerical or logical check. |
| Interpretation | Compares prediction with outcome and examines a plausible alternative. |
| Reproduction | Supplies the steps, data or seed and a labeled output. |

End your review with one change that could alter the conclusion. Save the original and revised versions. In the final portfolio, compare how you handled uncertainty in each year.
