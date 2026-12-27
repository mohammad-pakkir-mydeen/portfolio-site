import { bush, fern, mushroom, pine, rock, roundTree } from "../draw";
import type { Land } from "../land";

const forest: Land = {
  layers: [
    { base: 150, swell: 34, length: 900, grow: [{ plant: pine, every: 24, size: 62 }] },
    { base: 235, swell: 24, length: 700, grow: [{ plant: pine, every: 62, size: 128 }, { plant: roundTree, every: 260, size: 104 }] },
    {
      base: 312,
      swell: 14,
      length: 820,
      grow: [{ plant: fern, every: 74, size: 34 }, { plant: bush, every: 330, size: 54 }, { plant: mushroom, every: 290, size: 15 }],
      put: [[pine, 30, 330], [pine, 118, 230], [rock, 640, 50], [pine, 905, 260], [pine, 1520, 340], [pine, 1590, 250], [rock, 1840, 60], [pine, 2160, 300], [pine, 2700, 330], [pine, 2790, 240], [pine, 3150, 320]],
    },
  ],
  vehicles: [
    { kind: "camper", on: 1, from: 240, to: 1300, size: 70, seconds: 60 },
    { kind: "camper", on: 2, from: 1060, to: 1480, size: 128, seconds: 44, delay: -4 },
    { kind: "jeep", on: 2, from: 1980, to: 2700, size: 120, seconds: 44 },
  ],
  creatures: [
    { animal: "deer", on: 2, x: 325, size: 92, left: true, move: { kind: "breathe" } },
    { animal: "fox", on: 2, x: 20, size: 66, move: { kind: "breathe" } },
    { animal: "stag", on: 2, x: 740, size: 118, move: { kind: "breathe" } },
    { animal: "fox", on: 2, x: 1390, size: 78, move: { kind: "walk", by: 130, seconds: 17 } },
    { animal: "owl", on: 2, x: 1010, size: 40, y: 0, left: true, move: { kind: "breathe" } },
    { animal: "deer", on: 2, x: 915, size: 98, move: { kind: "breathe" } },
    { animal: "bear", on: 2, x: 1720, size: 128, move: { kind: "walk", by: 150, seconds: 34 } },
    { animal: "stag", on: 1, x: 1010, size: 56, left: true, move: { kind: "breathe" } },
    { animal: "deer", on: 2, x: 2430, size: 98, left: true, move: { kind: "breathe" } },
    { animal: "fox", on: 2, x: 2880, size: 74, left: true, move: { kind: "breathe" } },
  ],
};
export default forest;
