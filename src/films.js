export const films = [
  {
    name: "diffusion",
    title: "The random walk",
    lesson: "cells-3",
    summary: "A cluster spreads as particles move in random directions.",
    length: 17,
    cues: [
      [1.7, 3.5, "Now look at the whole crowd."],
      [4.2, 6.8, "It starts packed into one corner."],
      [7, 10.4, "With every random step, the cloud spreads further."],
      [10.8, 12.6, "That’s diffusion."],
      [12.9, 16.4, "No particle needs to know where the empty space is."],
    ],
  },
  {
    name: "scale",
    title: "Why size matters",
    lesson: "life-3",
    summary:
      "Double each side of a cube and compare its surface area with its volume.",
    length: 19,
    cues: [
      [5.5, 8.5, "The surface grows four times larger,"],
      [8.9, 11.5, "but the volume grows eight times larger."],
      [11.8, 13.5, "For a growing cell,"],
      [13.6, 18.4, "that means less surface for exchange per unit of volume."],
    ],
  },
  {
    name: "selection",
    title: "Moths in plain sight",
    lesson: "evolution-2",
    summary:
      "Two moths on a tree illustrate how inherited features can affect survival.",
    length: 24,
    cues: [
      [2.7, 5.9, "A moth lands on dark bark. Can you see it?"],
      [6.6, 8.7, "A pale moth on the same tree"],
      [8.8, 11, "is easier for a bird to spot."],
      [12, 13.9, "If colour is inherited,"],
      [14, 17.1, "and more dark moths survive to reproduce,"],
      [17.3, 19, "then over generations,"],
      [19.1, 21.3, "dark moths may become more common."],
      [21.5, 23.7, "That’s natural selection."],
    ],
  },

  {
    name: "stripe",
    title: "The invisible stripes",
    lesson: "senses-3",
    summary:
      "Put sensors on a striped wing to see how fine detail can disappear.",
    length: 32,
    cues: [
      [0.25, 3.7, "Can a striped wing look perfectly plain?"],
      [4, 8.4, "Put one sensor on each bright stripe of this pattern."],
      [8.8, 12.2, "Every reading is the same."],
      [12.7, 17, "The dark stripes have slipped between the sensors."],
      [17.4, 21.4, "Now move the sensors closer together."],
      [21.8, 26.4, "The light and dark bands come back into view."],
      [26.7, 30.6, "What you see depends on how you sample."],
    ],
  },
  {
    name: "lever",
    title: "A short lever",
    lesson: "motion-3",
    summary:
      "Move a weight toward a pivot and compare the force needed to hold it.",
    length: 30,
    cues: [
      [0.25, 4, "Imagine a small weight at the end of your arm."],
      [4.4, 6.1, "Your elbow is the pivot."],
      [6.6, 10.9, "The weight pulls down, quite far from that pivot."],
      [11.3, 15.4, "The muscle pulls up, much closer in."],
      [15.6, 20.2, "To balance the turning effect, the muscle pulls harder."],
      [20.6, 24, "Bring the weight closer to your elbow."],
      [24.4, 28.5, "The same weight now needs less muscle force."],
    ],
  },
  {
    name: "reef",
    title: "Two reefs, twenty fish",
    lesson: "conservation-2",
    summary:
      "Compare the odds of drawing two different species from each community.",
    length: 32,
    cues: [
      [1.4, 3.6, "Look at these two patches of reef."],
      [4, 8.3, "Both have ten fish, from two different species."],
      [8.6, 12.3, "On the left, nine are the same kind."],
      [12.6, 16.5, "On the right, there are five of each."],
      [16.9, 21.5, "Imagine picking a fish at random, and putting it back."],
      [22, 26.3, "Where is the next pick more likely to be different?"],
      [26.7, 30.7, "On the right, where the numbers are more even."],
    ],
  },
  {
    name: "driftclock",
    title: "A leaf on a 23-hour clock",
    lesson: "rhythms-3",
    summary:
      "Follow a 23-hour rhythm from a morning peak through midnight. Keep the date to see the true interval.",
    length: 32,
    cues: [
      [
        0.35,
        4.55,
        "Suppose a leaf reaches its highest point at six in the morning.",
      ],
      [
        4.9,
        8.85,
        "In steady light, its rhythm repeats every twenty-three hours.",
      ],
      [9.2, 13, "Tomorrow it peaks at five. Then four. Then three."],
      [13.45, 16.7, "Each day, the peak comes an hour earlier."],
      [17.1, 21, "After six cycles, the peak falls at midnight."],
      [21.35, 25.95, "The next one is eleven that night, still on day seven."],
      [
        26.35,
        31.4,
        "Keep the date and the time. The gap is still twenty-three hours.",
      ],
    ],
  },
  {
    name: "iris",
    title: "Where to draw the line",
    lesson: "inference-3",
    summary:
      "Compare two petal length cutoffs on 150 measured iris flowers. Count the hits and the mistakes.",
    length: 34,
    cues: [
      [0.35, 3.9, "Here are a hundred and fifty iris flowers."],
      [4.25, 8.1, "Each dot shows the length of one flower’s petal."],
      [
        8.5,
        13.1,
        "Can we spot the fifty virginica flowers using length alone?",
      ],
      [13.55, 17.75, "At five centimetres or more, we find forty-four."],
      [18.1, 21.25, "Two other flowers also pass that test."],
      [21.6, 25.25, "Raise the cutoff to five and a half centimetres."],
      [
        25.55,
        30,
        "Both false alarms disappear. So do sixteen correct matches.",
      ],
      [30.6, 33.5, "Which mistake would cost you more?"],
    ],
  },
];
