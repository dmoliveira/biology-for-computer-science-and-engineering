// Numbers in the worked examples also appear in the companion SVG diagrams.
export const methods = {
  scale: {
    group: "Measurement",
    title: "Scale and geometry",
    idea: "Turn pixels into physical lengths, areas and volumes.",
    rule: "Length = pixels × length per pixel",
    explain:
      "Divide a known length by the number of pixels it spans. Each independent dimension needs its own conversion factor. For a square pixel with edge s, the area is s². A cube with that edge has volume s³.",
    example:
      "A 6 mm scale bar spans 30 pixels. That gives 6 ÷ 30 = 0.2 mm per pixel. A 15 by 10 pixel patch measures 3 by 2 mm, so its area is 6 mm².",
    trap: "A single linear scale factor cannot convert pixel counts to area. Check whether your pixels are square and whether the scale applies at the object’s depth.",
    lab: "pixels",
  },
  rates: {
    group: "Measurement",
    title: "Rates and units",
    idea: "Compare flows over unequal time windows.",
    rule: "Mean rate = total amount ÷ total time",
    explain:
      "Sketch the measurement interval and mark its start and end. Convert durations to a common unit. For a mean rate, divide the combined amount by the whole interval, counting any pauses. A density uses a similar ratio with area or volume below the line.",
    example:
      "A sensor registers 6 events over two seconds, then 3 over one second and none over the last second. Over four seconds the rate is 9 ÷ 4 = 2.25 events per second.",
    trap: "A mean of segment rates gives every segment equal weight. Pool counts and durations first when segments differ in length.",
    lab: "signal",
  },
  percent: {
    group: "Measurement",
    title: "Percentages and change",
    idea: "Choose the right denominator and distinguish percentage points from relative changes.",
    rule: "Percentage = 100 × part ÷ reference",
    explain:
      "Name what counts as the whole. A percentage of a total uses that total as the reference. A relative change uses the starting value. Subtracting two percentages gives the change in percentage points.",
    example:
      "Leaf cover rises from 40% to 50%. The increase is 10 percentage points. Relative to the starting cover the increase is 100 × (50 − 40) ÷ 40 = 25%.",
    trap: "If the baseline is zero, relative percentage change is undefined. Report the absolute change instead.",
    lab: "flow",
  },
  balance: {
    group: "Flows and change",
    title: "Signed balances",
    idea: "Track material or energy as it crosses a boundary.",
    rule: "Final stock = initial stock + inputs − outputs",
    explain:
      "Choose a boundary and a time interval. Give incoming quantities positive signs and outgoing quantities negative signs. Add quantities in the same unit. Convert each rate to an amount over the interval before using it in the balance.",
    example:
      "A canopy initially stores 8 litres. It receives 5 litres and loses 7 litres. The signed change is −2 litres and the final stock is 6 litres.",
    trap: "A negative change can leave a positive stock. Decide which of those two quantities the question asks for.",
    lab: "leaf",
  },
  products: {
    group: "Flows and change",
    title: "Products and levers",
    idea: "Predict how two factors combine and balance a joint.",
    rule: "Torque magnitude = force × perpendicular arm",
    explain:
      "When a model multiplies two factors, their changes multiply too. For a lever in balance, clockwise and counterclockwise torques cancel. Measure each perpendicular arm from the pivot to the line of action of the force.",
    example:
      "A downward force of 2 N acts 6 cm to the left of a pivot. A downward force of 4 N acts 3 cm to the right. Each torque has magnitude 12 N·cm, or 0.12 N·m. They oppose one another.",
    trap: "The straight distance from the pivot to the point of attachment can exceed the perpendicular moment arm.",
    lab: "lever",
  },
  powers: {
    group: "Flows and change",
    title: "Powers and repeated change",
    idea: "Recognize doubling, halving and changes of scale.",
    rule: "Final amount = start × factorⁿ",
    explain:
      "A fixed multiplicative change acts on the current amount, so n equal steps multiply by the factor n times. If the step count is unknown, count the doublings or halvings. For a positive factor other than one, a logarithm can recover the exponent from a positive ratio.",
    example:
      "A signal halves every 5 minutes. Starting at 80, the next three readings are 40, 20 and 10. After 15 minutes its value is 80 × (1/2)³ = 10.",
    trap: "Repeatedly halving removes a different amount at each step. Subtracting half the original amount each time would give a different process.",
    lab: "lineage",
  },
  counting: {
    group: "Structures and systems",
    title: "Counting and connections",
    idea: "Distinguish objects, links and routes.",
    rule: "One open chain of n nodes has n − 1 links",
    explain:
      "Write down what counts as one object. For paths, order and allowed direction matter. For reachable nodes, count each destination once even if several paths reach it. Drawing a small instance can expose double counting.",
    example:
      "A points to B and C. Both B and C point to D. From A there are two paths of length two, A–B–D and A–C–D, but only one distinct endpoint at exactly two steps.",
    trap: "A link drawn twice in a symmetric table can represent just one undirected connection. Check the convention before counting.",
    lab: "contacts",
  },
  sets: {
    group: "Structures and systems",
    title: "Sets and overlap",
    idea: "Count shared species, distinct records and overlapping intervals.",
    rule: "Union size = size A + size B − shared count",
    explain:
      "The intersection contains members shared by both sets. The union contains everything in either set. The Jaccard similarity divides intersection size by union size when the union is nonempty. Half-open time intervals include their start and exclude their end.",
    example:
      "Site A has 5 species and site B has 4. They share 3, so 5 + 4 − 3 = 6 distinct species occur overall. Their Jaccard similarity is 3 ÷ 6 = 0.5.",
    trap: "Adding both totals counts the shared members twice. For empty sets, state your convention before interpreting a similarity.",
    lab: "seasons",
  },
  steps: {
    group: "Structures and systems",
    title: "Steps and equilibria",
    idea: "Predict the next state and identify a steady one.",
    rule: "Next value = current value + rate × time step",
    explain:
      "A forward Euler step uses the rate at the beginning of an interval as an approximation for the entire interval. Recompute it after every update. For a fixed point of any discrete rule, set the output equal to the input and solve.",
    example:
      "A store receives 4 units per day and loses half its current amount per day. Starting at 4, daily Euler estimates are 6, 7 and 7.5. At 8 the rates balance and the estimate would stay fixed.",
    trap: "An equilibrium can be unstable. If changing the time step changes the qualitative behavior, investigate the approximation before making a biological claim.",
    lab: "euler",
  },
  averages: {
    group: "Evidence and uncertainty",
    title: "Averages and weights",
    idea: "Choose between pooled observations and equally weighted groups.",
    rule: "Weighted mean = sum of weighted values ÷ total weight",
    explain:
      "Decide what gets one vote. When each observation counts equally, multiply each group mean by its group size before pooling. For an equally weighted group comparison use equal group weights. A median uses the middle ordered value or the mean of the middle pair.",
    example:
      "Three leaves on one tree average 4 cm wide. One leaf on another is 8 cm wide. Pooling leaves gives (3 × 4 + 1 × 8) ÷ 4 = 5 cm. An equal-weight average of tree means gives 6 cm.",
    trap: "Pooling measurements changes the question. Report what each observation represents and whether observations share a tree or site.",
    lab: "penguins",
  },
  chance: {
    group: "Evidence and uncertainty",
    title: "Probability and detection",
    idea: "Work with complements, branches and independent events.",
    rule: "P(A and B) = P(A) × P(B given A)",
    explain:
      "Follow a single path through a probability tree by multiplying the branch probabilities. If events are independent, the probability of B stays the same after A. For at least one success, it can be easier to subtract the probability of no successes from one.",
    example:
      "A present bird has a 60% chance of detection on each of two independent visits. Missing it twice has probability 0.4 × 0.4 = 0.16. At least one detection has probability 0.84.",
    trap: "Bad weather on both visits can make misses correlated. Independence is an assumption you need to justify.",
    lab: "inheritance",
  },
  errors: {
    group: "Evidence and uncertainty",
    title: "Prediction error",
    idea: "Separate systematic bias from typical error magnitude.",
    rule: "Signed error = prediction − observation",
    explain:
      "Define the sign first. Average signed errors to estimate systematic offset. Take absolute values before averaging for mean absolute error. Squaring, averaging and then taking the square root gives root mean square error, which gives more influence to large misses.",
    example:
      "A model predicts 5 counts for all three observations, 3, 5 and 7. Errors of +2, 0 and −2 average to zero. Mean absolute error is (2 + 0 + 2) ÷ 3, about 1.33 counts.",
    trap: "Opposite errors can cancel in the signed mean. Inspect magnitudes and the conditions in which errors occur.",
    lab: "prediction",
  },
};
export const methodIds = Object.keys(methods);
export const problemsPerMethod = 12;
export const methodTotal = methodIds.length * problemsPerMethod;
