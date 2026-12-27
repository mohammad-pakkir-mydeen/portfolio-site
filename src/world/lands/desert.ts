import { bush, cactus, grass, mesa, rock, WIDTH } from "../draw";
import type { Land } from "../land";

const desert: Land = {
  layers: [
    { base: 215, swell: 12, length: 1500, put: [[mesa, 330, 150], [mesa, 620, 90], [mesa, 1180, 190], [mesa, 1530, 110], [mesa, 2150, 170], [mesa, 2700, 130]] },
    { base: 250, swell: 34, length: 980, grow: [{ plant: cactus, every: 300, size: 62 }] },
    {
      base: 315,
      swell: 17,
      length: 1300,
      grow: [{ plant: rock, every: 420, size: 40 }, { plant: bush, every: 700, size: 34 }],
      put: [[cactus, 70, 190], [cactus, 560, 118], [cactus, 1240, 172], [cactus, 1690, 200], [cactus, 2300, 150], [cactus, 2960, 185]],
      rows: [(at) => grass(0, WIDTH, 60, 20, false, 9, at)],
    },
  ],
  vehicles: [
    { kind: "jeep", on: 1, from: 250, to: 1330, size: 66, seconds: 46 },
    { kind: "jeep", on: 2, from: 1040, to: 1980, size: 132, seconds: 40, delay: -6 },
    { kind: "jeep", on: 1, from: 1560, to: 2560, size: 62, seconds: 50 },
  ],
  creatures: [
    { animal: "fennec", on: 2, x: 345, size: 68, left: true, move: { kind: "breathe" } },
    { animal: "camel", on: 1, x: 300, size: 78, group: [[1.15, 0.02], [2.35, -0.02]], move: { kind: "walk", by: 420, seconds: 70 } },
    { animal: "fennec", on: 2, x: 930, size: 74, move: { kind: "breathe" } },
    { animal: "lizard", on: 2, x: 760, size: 66, move: { kind: "walk", by: 130, seconds: 15 } },
    { animal: "camel", on: 2, x: 1430, size: 170, left: true, move: { kind: "breathe" } },
    { animal: "fennec", on: 2, x: 2040, size: 72, left: true, move: { kind: "walk", by: 160, seconds: 14 } },
    { animal: "camel", on: 2, x: 2580, size: 160, move: { kind: "breathe" } },
    { animal: "vulture", on: "air", x: 48, y: 17, size: 76, move: { kind: "circle", seconds: 26 } },
    { animal: "vulture", on: "air", x: 60, y: 26, size: 44, move: { kind: "circle", seconds: 19 } },
  ],
};
export default desert;
