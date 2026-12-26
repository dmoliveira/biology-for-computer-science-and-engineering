export const parts = {
  nucleus: {
    title: "Nucleus",
    color: "#8e64ad",
    pin: [-0.73, 0.34, 0.28],
    lesson: "heredity-2",
    explanation:
      "The nuclear envelope separates most of the cell’s DNA from the cytoplasm. Messages copied from DNA can pass through nuclear pores. The darker nucleolus helps assemble ribosome subunits.",
    prompt:
      "Trace where a message must cross a boundary before a ribosome can read it.",
  },
  er: {
    title: "Rough ER",
    color: "#397f9f",
    pin: [-1.4, -0.79, 0.32],
    lesson: "cells-5",
    explanation:
      "The rough endoplasmic reticulum is a connected membrane system continuous with the nuclear envelope. The dots represent ribosomes on the cytoplasmic side. Many proteins destined for secretion enter the ER while they are being made.",
    prompt:
      "Which surface of the ER faces the cytosol, the fluid around organelles? Look for the attached ribosomes.",
  },
  golgi: {
    title: "Golgi apparatus",
    color: "#d18a22",
    pin: [1.23, -0.05, 0.3],
    lesson: "cells-5",
    explanation:
      "Flattened membrane sacs modify and sort cargo. For many secreted proteins, transport vesicles arrive from the ER at one face and new carriers depart from the other.",
    prompt:
      "Compare the stacked sacs with the ER. Which part of the route requires cargo to move between compartments?",
  },
  mitochondrion: {
    title: "Mitochondrion",
    color: "#c65a25",
    pin: [0.65, 1.32, 0.08],
    lesson: "energy-4",
    explanation:
      "An outer membrane surrounds a folded inner membrane. The folds, called cristae, provide room for machinery that converts an ion gradient into ATP. A mitochondrion is outside the ER-to-Golgi cargo route.",
    prompt:
      "Look at the cristae. How could folding increase membrane area without increasing the footprint?",
  },
  vesicle: {
    title: "Transport vesicle",
    color: "#c26054",
    pin: [2.28, 0.25, 0.18],
    lesson: "cells-5",
    explanation:
      "A small membrane-bound carrier can bud from one compartment and fuse with another. A soluble cargo molecule can stay inside the carrier throughout the journey.",
    prompt:
      "If a vesicle fuses with the cell surface, where will its contents be released?",
  },
  membrane: {
    title: "Cell membrane",
    color: "#267861",
    pin: [2.975, 0.19, 0.12],
    lesson: "cells-2",
    explanation:
      "The plasma membrane separates the cytoplasm from the surroundings. Its lipid bilayer and embedded proteins control exchange. The front is removed here to reveal the structures behind it.",
    prompt:
      "Imagine closing the cutaway. Which surface would you have to cross to reach the cytosol?",
  },
};
// Percentages refer to the uncropped 3:2 plate. The tour uses different
// carriers at the receiving and departing sides of the Golgi.
export const platePins = {
  nucleus: [31, 38],
  er: [39, 66],
  golgi: [79, 43],
  mitochondrion: [57, 16],
  vesicle: [90.2, 49.6],
  membrane: [27, 87],
};
export const cargoPin = (step) =>
  step === 1
    ? [68.4, 37.7]
    : step === 4
      ? [94.7, 57.2]
      : platePins[routeSteps[step][0]];
export const routeSteps = [
  [
    "er",
    "Enter the rough ER",
    "Imagine a soluble protein destined for export. A ribosome on the outside of the rough ER makes the chain, which enters the ER interior. Keep track of which side of the membrane contains the protein.",
  ],
  [
    "vesicle",
    "Leave in a carrier",
    "A small carrier buds from the ER. The protein remains enclosed. It does not have to swim through the cytosol.",
    [0.426, 0.26, 0.33],
  ],
  [
    "golgi",
    "Pass through the Golgi",
    "The carrier delivers cargo to the receiving side of the Golgi. As the cargo progresses through the stack it may be modified and sorted for its destination.",
  ],
  [
    "vesicle",
    "Travel to the surface",
    "Another vesicle carries the protein toward the plasma membrane. Its inside is still separated from the cytosol.",
    [2.28, 0.25, 0.18],
  ],
  [
    "membrane",
    "Release the cargo",
    "The vesicle membrane merges with the plasma membrane. The inside of the vesicle opens to the outside of the cell, so the soluble cargo is released.",
  ],
];
