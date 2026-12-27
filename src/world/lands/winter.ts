import { cabin, rock, snowyPine } from "../draw";
import type { Land } from "../land";

const winter: Land = {
  layers: [
    { base: 170, swell: 74, length: 620, sharp: true },
    { base: 240, swell: 20, length: 800, grow: [{ plant: snowyPine, every: 58, size: 92 }] },
    {
      base: 314,
      swell: 12,
      length: 1000,
      put: [[snowyPine, 40, 280], [snowyPine, 130, 190], [cabin, 560, 118], [snowyPine, 700, 210], [snowyPine, 1180, 250], [rock, 1330, 50], [snowyPine, 1640, 300], [snowyPine, 1730, 210], [cabin, 2220, 124], [snowyPine, 2360, 230], [snowyPine, 2800, 290], [snowyPine, 3120, 250]],
    },
  ],
  things: [
    { kind: "smoke", on: 2, x: 596, up: 100, size: 46 },
    { kind: "smoke", on: 2, x: 2258, up: 105, size: 48 },
  ],
  vehicles: [
    { kind: "snowmobile", on: 1, from: 230, to: 1250, size: 54, seconds: 34 },
    { kind: "snowmobile", on: 2, from: 1010, to: 1900, size: 100, seconds: 30, delay: -5 },
  ],
  creatures: [
    { animal: "reindeer", on: 2, x: 315, size: 104, left: true, move: { kind: "breathe" } },
    { animal: "reindeer", on: 2, x: 775, size: 128, move: { kind: "breathe" } },
    { animal: "hare", on: 2, x: 960, size: 34, left: true, move: { kind: "breathe" } },
    { animal: "wolf", on: 2, x: 1370, size: 100, move: { kind: "walk", by: 90, seconds: 15 } },
    { animal: "snowyowl", on: 2, x: 1330, y: 24, size: 46, move: { kind: "breathe" } },
    { animal: "reindeer", on: 2, x: 1880, size: 120, left: true, move: { kind: "breathe" } },
    { animal: "hare", on: 2, x: 1980, size: 38, move: { kind: "breathe" } },
    { animal: "wolf", on: 2, x: 2560, size: 100, left: true, move: { kind: "breathe" } },
    { animal: "reindeer", on: 1, x: 900, size: 52, group: [[0.95, 0.02], [1.9, -0.02]], move: { kind: "walk", by: 240, seconds: 50 } },
  ],
};
export default winter;
