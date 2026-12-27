import { barn, fence, grass, hayBale, roundTree, windmill, WIDTH } from "../draw";
import type { Land } from "../land";

const farm: Land = {
  layers: [
    { base: 190, swell: 22, length: 1300, grow: [{ plant: roundTree, every: 150, size: 34 }], put: [[barn, 1720, 62]], },
    {
      base: 245,
      swell: 16,
      length: 1050,
      put: [[windmill, 520, 190], [barn, 800, 120], [roundTree, 1010, 110], [roundTree, 1210, 90], [windmill, 1900, 170], [barn, 2300, 130], [roundTree, 2560, 120], [roundTree, 60, 120]],
      rows: [(at) => fence(980, 1880, at, 20)],
    },
    {
      base: 314,
      swell: 9,
      length: 900,
      grow: [{ plant: hayBale, every: 560, size: 58, from: 480 }],
      rows: [(at) => fence(0, 420, at, 40), (at) => fence(1120, 1790, at, 40), (at) => grass(0, WIDTH, 15, 13, false, 4, at)],
    },
  ],
  front: (at) => grass(0, WIDTH, 9, 58, true, 8, (x) => at(x) + 34),
  things: [
    { kind: "sails", on: 1, x: 520, up: 171, size: 150 },
    { kind: "sails", on: 1, x: 1900, up: 153, size: 134 },
    { kind: "tractor", on: 1, x: 1350, up: 0, size: 62 },
  ],
  vehicles: [{ kind: "pickup", on: 2, from: 1060, to: 1760, size: 122, seconds: 42, delay: -4 }],
  creatures: [
    { animal: "rooster", on: 2, x: 365, size: 46, left: true, move: { kind: "breathe" } },
    { animal: "cow", on: 2, x: 40, size: 124, move: { kind: "breathe" } },
    { animal: "rooster", on: 2, x: 955, size: 46, move: { kind: "breathe" } },
    { animal: "hen", on: 2, x: 1010, size: 38, move: { kind: "walk", by: 70, seconds: 13 } },
    { animal: "sheep", on: 1, x: 640, size: 42, group: [[1.2, 0.05], [-1.1, 0.06]], move: { kind: "breathe" } },
    { animal: "horse", on: 2, x: 725, size: 132, move: { kind: "walk", by: 90, seconds: 15 } },
    { animal: "sheep", on: 2, x: 1400, size: 80, group: [[1.05, 0.02]], move: { kind: "breathe" } },
    { animal: "cow", on: 2, x: 1850, size: 122, left: true, move: { kind: "breathe" } },
    { animal: "hen", on: 2, x: 2180, size: 40, left: true, group: [[1.2, 0]], move: { kind: "breathe" } },
    { animal: "horse", on: 2, x: 2620, size: 128, left: true, move: { kind: "breathe" } },
    { animal: "swallow", on: "air", x: 0, y: 19, size: 30, group: [[1.5, 0.7], [2.9, -0.5]], move: { kind: "cross", seconds: 24 } },
  ],
};
export default farm;
