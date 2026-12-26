// These are deliberately small teaching datasets, not measurements of actual organisms.
export const cases = [
  {
    theme: "Life & matter",
    title: "Where did the water go?",
    art: 13,
    lead: "A greenhouse dashboard reports that a fern absorbed more water than it lost. A second display shows that the dissolved material in its leaves became more concentrated. A technician thinks the two readings contradict each other. Audit both claims.",
    setup:
      "Start with 6 mL of water and 12 µmol of a dissolved marker in the leaves. The stem and roots begin with 20 mL. Treat each row as an amount in one hour. The marker stays in the leaves, vapor carries no marker and the only water transfers are those in the table.",
    columns: [
      "Hour",
      "Soil to roots (mL)",
      "Stem to leaves (mL)",
      "Leaves to air (mL)",
    ],
    rows: [
      [1, 6, 4, 3],
      [2, 7, 2, 5],
      [3, 3, 3, 3],
    ],
    asks: [
      [
        "Close the balance",
        "What is the change in the entire plant’s water during each hour? Why should the middle column of transfers disappear from your equation?",
        "Add the soil input and subtract the vapor loss. Net gains are 3, 2 and 0 mL. The full plant gains 5 mL and ends at 31 mL. Stem-to-leaf water leaves one internal compartment and enters another, so its contributions cancel.",
      ],
      [
        "Change the boundary",
        "Track leaf water after each row. Compute the initial and final marker concentrations in µmol/mL. Can both displays be right?",
        "The leaves end the hours with 7, 4 and 4 mL. They began at 12 / 6 = 2 µmol/mL and finish at 12 / 4 = 3 µmol/mL. The rest of the plant ends with 27 mL. The whole plant gained water while the leaves lost water. Both displays are consistent.",
      ],
      [
        "Design a better display",
        "If you can add just one signal to the whole-plant total, which would reveal the leaf deficit? Explain why increasing concentration alone might mislead in a real leaf.",
        "Measure leaf water directly, or display the accumulated inflow to leaves minus vapor loss with a known initial state. Concentration would be a useful proxy only if the marker amount were fixed. Transport or chemical change could alter the numerator as well as the denominator.",
      ],
    ],
    deliver:
      "Sketch the two dashboard traces on labeled axes. Mark the hour at which they tell different stories. Add one alarm condition and a reason it could fail.",
    lessons: ["life-4", "chemistry-6", "plants-4"],
    lab: "leaf",
  },
  {
    theme: "Cells & information",
    title: "Which cell did the camera follow?",
    art: 14,
    lead: "A time-lapse camera follows a fictional embryo. A tracking program assigns each object the label of its nearest neighbor in the preceding frame. During a missing interval, the number of cells doubles. Decide what the program can recover from the images alone.",
    setup:
      "Assume simple cell divisions, no cell loss and equal sharing of volume. Every daughter receives a copy of the same inherited information. The letters are temporary labels assigned within each frame. Positions are projected onto one horizontal axis. The cells are schematic cubes.",
    columns: [
      "Frame",
      "Label",
      "Center x (µm)",
      "Volume (µm³)",
      "Visible signal",
    ],
    rows: [
      [0, "A", 5, 512, "dim"],
      [1, "B", 3, 256, "dim"],
      [1, "C", 7, 256, "bright"],
      [3, "D", 1, 128, "dim"],
      [3, "E", 4, 128, "bright"],
      [3, "F", 6, 128, "dim"],
      [3, "G", 9, 128, "bright"],
    ],
    asks: [
      [
        "Check the segmentation",
        "Does each frame conserve total modeled volume? If A eventually becomes eight equal cubes at fixed total volume, how does the sum of the individual surface areas change?",
        "The three observed totals are 512, 2 × 256 and 4 × 128 µm³. One cube of side 8 µm has area 384 µm². Eight cubes of side 4 µm have total area 768 µm². This includes faces in contact, so it does not measure the exposed outside of the whole embryo.",
      ],
      [
        "Separate ancestry from position",
        "List the parents a nearest-center rule assigns to D, E, F and G. Give a different pair of assignments compatible with equal division if the cells can move.",
        "The rule puts D and E under B and F and G under C. D and F could instead descend from B, with E and G from C. Both assignments conserve volume for each parent. A bound on motion or intervening images could distinguish some possibilities.",
      ],
      [
        "Question the label",
        "Could a bright region alone tell you that a daughter inherited different DNA? Describe an alternative explanation and one camera limitation.",
        "Different activity of the same inherited information can give cells different visible states. Illumination or a change in focus can also change apparent brightness. A bright label alone does not establish a change in inherited sequence or a unique parent.",
      ],
    ],
    deliver:
      "Draw two compatible lineage trees and annotate every inference with the observation or assumption that supports it. Explain which new frame you would most like to see.",
    lessons: ["cells-1", "heredity-2", "development-2"],
    lab: "lineage",
  },
  {
    theme: "Energy & signals",
    title: "Can a low-power sensor see the stripes?",
    art: 15,
    lead: "An artificial retina has to distinguish a uniform bright field from four repeating stripes. Adding sensors costs energy. The engineering team wants to save power by keeping only a single count per frame.",
    setup:
      "Treat the striped scene as four sinusoidal cycles. Each sensor reads 50 + 50 cos(2π × 4 × i / N + φ), with i from 0 to N − 1. The uniform scene is 100 everywhere. A reading of 75 or more produces one pulse. Each frame costs 2 energy units per sensor plus 3 for each pulse. The budget is 32 units.",
    columns: ["Sensors", "Phase", "Striped readings", "Uniform readings"],
    rows: [
      [4, "0°", "100 repeated", "100 repeated"],
      [8, "0°", "100 and 0 alternating", "100 repeated"],
      [8, "90°", "50 repeated", "100 repeated"],
      [16, "0°", "100, 50, 0, 50 repeated", "100 repeated"],
    ],
    asks: [
      [
        "Audit the power claim",
        "Calculate pulse counts and energy costs for the four striped rows and the corresponding uniform frames.",
        "Striped counts are 4, 4, 0 and 4. Costs are 20, 28, 16 and 44. Uniform counts are 4, 8, 8 and 16. Uniform costs are 20, 40, 40 and 80. Sixteen sensors exceed the budget even on this striped scene.",
      ],
      [
        "Find an ambiguity",
        "Can the four-sensor instrument distinguish the scenes at zero phase? Could a different decoder recover what it missed from these four readings?",
        "Both scenes produce four readings of 100, hence the same count and cost. Even retaining every sample would leave the ambiguity. A decoder cannot recover the distinction from those observations alone.",
      ],
      [
        "Change the design",
        "At eight sensors, suppose a local circuit stops transmitting after five pulses. All sensors still incur their fixed costs. Does a capped count distinguish both striped rows from the uniform row under budget?",
        "The uniform output becomes 5 at a cost of 16 + 15 = 31 units. The striped outputs stay 4 and 0, at costs 28 and 16. A rule that treats five as uniform separates these three examples. The cap loses information about other scenes producing five or more pulses.",
      ],
    ],
    deliver:
      "Draw a block diagram with sampling, threshold, pulse cap and decoder. Give an untested scene and predict which block might make it ambiguous.",
    lessons: ["energy-6", "neural-5", "senses-3"],
    lab: "sampling",
  },
  {
    theme: "Organisms & change",
    title: "Training, inheritance or a changing sample?",
    art: 16,
    lead: "Two bird colonies were timed on the same flight course. After a training season the overall average flight time fell. A headline calls this rapid evolution of better flight. Examine the evidence before accepting the story.",
    setup:
      "A shorter time is faster. Counts are observations of different birds in two surveys. No individuals are linked across surveys. Treat each row’s mean as exact for this exercise. In a separate mechanical sketch a 10 N load acts at 30 cm and a perpendicular muscle pulls at 6 cm.",
    columns: ["Survey", "Colony", "Birds", "Mean time (s)"],
    rows: [
      ["Before", "Harbor", 10, 8],
      ["Before", "Cliff", 30, 12],
      ["After", "Harbor", 30, 9],
      ["After", "Cliff", 10, 13],
    ],
    asks: [
      [
        "Compare like with like",
        "Compute a bird-weighted mean for each survey and the change within each colony. What happens if you assign equal weight to each colony in both surveys?",
        "The first mean is (10 × 8 + 30 × 12) / 40 = 11 s. The second is (30 × 9 + 10 × 13) / 40 = 10 s. Both colony means actually increase by one second. Equal colony weights give 10 then 11 s. The mix of birds shifted toward the faster colony.",
      ],
      [
        "Separate timescales",
        "Do these data show improvement in individual birds, or a shift in inherited features over generations? Identify evidence each claim would need.",
        "Different birds were observed. Repeated measures of the same individuals under comparable conditions would address individual change. An evolutionary account needs evidence of inherited differences and change across generations. A training response, sampling changes and environmental conditions can all influence the observation.",
      ],
      [
        "Check the mechanical analogy",
        "Find the required muscle force in the sketch. What happens if the pull angle falls to 30°? Does this calculation explain the change in flight times?",
        "Balancing torque requires 10 × 30 / 6 = 50 N. At 30° the effective arm is 3 cm, requiring 100 N. This calculation describes a static idealization. The surveys do not report limb geometry, dynamic forces or wind, so the example cannot establish the cause of the timing change.",
      ],
    ],
    deliver:
      "Write a replacement headline, supply a plot of the four group means and a short note explaining the population to which your conclusion applies.",
    lessons: ["physiology-1", "evolution-2", "motion-2"],
    lab: "lever",
  },
  {
    theme: "Ecosystems & structure",
    title: "When does a bridge disappear?",
    art: 17,
    lead: "Three small habitat patches lie along a coast. A reserve planner builds an undirected contact graph for a fictional animal by linking patches within 5 km. A proposed bridge patch looks essential, but the measurements have uncertainty.",
    setup:
      "Use Euclidean distances between the reported centers and include distances exactly at the cutoff. Estimate A and C as fixed for this calculation. The x coordinate of B could lie anywhere from 2.8 to 3.2 km. Resource arrows in a second graph run from food to consumer.",
    columns: ["Patch", "x (km)", "y (km)", "Observed species"],
    rows: [
      ["A", 0, 0, "grass, hare"],
      ["B", 3, 4, "grass, hare, fox"],
      ["C", 6, 0, "hare, fox"],
    ],
    asks: [
      [
        "Rebuild the graph",
        "Which edges occur at the reported coordinates? What is the shortest number of hops from A to C?",
        "AB and BC are each 5 km by the 3–4–5 triangle. AC is 6 km. The shortest route takes two hops through B. Counting both halves of a symmetric contact matrix would double the edge count.",
      ],
      [
        "Propagate uncertainty",
        "Move B to x = 3.2. Does a route still exist? Repeat for x = 2.8. Why is rounding before classification risky?",
        "At 3.2, AB is √26.24 ≈ 5.12 and BC is √23.84 ≈ 4.88 km. Only BC remains. At 2.8 the roles reverse. Rounding to whole kilometers would turn both values into 5 and report a route that fails the original rule.",
      ],
      [
        "Choose a claim the graph supports",
        "Can you infer that food can sustain the observed foxes at C? Compare an undirected contact edge with the directed chain grass → hare → fox.",
        "The distance graph represents possible movement under an assumed cutoff. A feeding graph describes a direction of resource transfer. Neither supplies the amounts of food, movement records or time scale needed to establish persistence. Observing no grass at C could also reflect missed detection.",
      ],
    ],
    deliver:
      "Publish three contact matrices, mark the vulnerable edge in each and recommend what to measure next before spending a conservation budget.",
    lessons: ["ecology-3", "structure-4", "conservation-5"],
    lab: "contacts",
  },
  {
    theme: "Modeling & evidence",
    title: "Is the camera measuring recovery?",
    art: 18,
    lead: "An imaging system estimates the projected area of a leaf as it unfolds after a disturbance. A team fits a feedback model to the apparent deficit from a 10 mm² target. Their site A measurements look exact. Site B uses a different illumination setting.",
    setup:
      "Each pixel represents 0.01 mm². The reference column comes from independently drawn outlines. The algorithm always uses the same intensity threshold. Treat A as the development set and B as a held-out site. The area deficit is target minus estimated area.",
    columns: ["Site", "Time (h)", "Reference pixels", "Algorithm pixels"],
    rows: [
      ["A", 0, 200, 200],
      ["A", 1, 600, 600],
      ["A", 2, 800, 800],
      ["B", 0, 200, 160],
      ["B", 1, 600, 480],
      ["B", 2, 800, 640],
    ],
    asks: [
      [
        "Fit a simple rule",
        "On A, compute the deficit at each time and find a constant multiplier predicting the next deficit. With one-hour steps, what gain would produce that multiplier in a forward Euler recovery model?",
        "Areas are 2, 6 and 8 mm², leaving deficits of 8, 4 and 2 mm². Each deficit is half the preceding one. In the update factor 1 − h × gain, h = 1 hour gives a gain of 0.5 per hour. This is an estimate under a specific discrete update.",
      ],
      [
        "Evaluate the held-out site",
        "Compute the algorithm’s mean absolute area error on each site. On B, is a single constant multiplier consistent with the estimated deficits?",
        "The error on A is zero. On B the estimated areas are 1.6, 4.8 and 6.4 mm². Absolute errors are 0.4, 1.2 and 1.6 mm², averaging about 1.067 mm². Deficits of 8.4, 5.2 and 3.6 have ratios about 0.619 and 0.692. They do not follow one exact multiplier.",
      ],
      [
        "Separate measurement from dynamics",
        "Suppose you multiply B’s estimated areas by 1.25 after seeing its references. Can you now quote B as an independent evaluation? Which data would you seek next?",
        "The correction removes the error on these rows, but it was selected on B. Keep the original B score and describe the correction as exploratory. Test the revised rule on another untouched set with independently assessed outlines and varying illumination. Agreement in area alone would still leave mask location unchecked.",
      ],
    ],
    deliver:
      "Make a two-panel figure separating observed area from inferred state. Include an evaluation table and a paragraph on why a more complicated biological model might fit a camera artifact.",
    lessons: ["systems-6", "data-4", "imaging-5"],
    lab: "pixels",
  },
];
