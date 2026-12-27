import { bareTree, bush, fern, mushroom, rock, roundTree } from "../draw";
import type { Land } from "../land";

const autumn: Land = {
  layers: [
    { base: 165, swell: 42, length: 780, grow: [{ plant: roundTree, every: 34, size: 48 }] },
    { base: 240, swell: 22, length: 640, grow: [{ plant: roundTree, every: 84, size: 112 }, { plant: bareTree, every: 360, size: 120 }] },
    {
      base: 312,
      swell: 14,
      length: 900,
      grow: [{ plant: fern, every: 120, size: 26 }, { plant: mushroom, every: 210, size: 18 }, { plant: bush, every: 420, size: 48 }],
      put: [[bareTree, 70, 300], [rock, 610, 44], [bareTree, 980, 260], [roundTree, 1560, 270], [bareTree, 2080, 300], [roundTree, 2640, 250], [bareTree, 3080, 310]],
    },
  ],
  vehicles: [{ kind: "train", on: 1, from: -420, to: 3500, size: 104, seconds: 120, delay: -28 }],
  creatures: [
    { animal: "squirrel", on: 2, x: 350, size: 60, left: true, move: { kind: "breathe" } },
    { animal: "squirrel", on: 2, x: 750, size: 62, move: { kind: "breathe" } },
    { animal: "hedgehog", on: 2, x: 850, size: 54, move: { kind: "walk", by: 130, seconds: 32 } },
    { animal: "crow", on: 2, x: 612, y: 22, size: 42, move: { kind: "breathe" } },
    { animal: "boar", on: 2, x: 1370, size: 104, move: { kind: "walk", by: 100, seconds: 27 } },
    { animal: "squirrel", on: 2, x: 1720, size: 60, left: true, move: { kind: "breathe" } },
    { animal: "crow", on: 2, x: 2260, size: 44, left: true, group: [[1.3, 0.02]], move: { kind: "breathe" } },
    { animal: "hedgehog", on: 2, x: 2780, size: 52, left: true, move: { kind: "breathe" } },
    { animal: "goose", on: "air", x: 0, y: 12, size: 40, group: [[-0.95, 0.42], [-0.95, -0.42], [-1.9, 0.84], [-1.9, -0.84], [-2.85, 1.26]], move: { kind: "cross", seconds: 38 } },
  ],
};
export default autumn;
