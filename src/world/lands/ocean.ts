import { boat, coral, fanCoral, kelp, lighthouse, palm, rock } from "../draw";
import type { Land } from "../land";

/** Page 0 is the surface. Its layers are far water with an island, the sea bed in the back, and the sea bed in front. */
const ocean: Land = {
  sea: true,
  layers: [
    { base: 262, swell: 60, length: 1500, grow: [{ plant: palm, every: 120, size: 50, from: 820, to: 1290 }], put: [[lighthouse, 1010, 150], [palm, 880, 70], [boat, 300, 58], [boat, 1500, 40]] },
    { base: 282, swell: 26, length: 760, grow: [{ plant: coral, every: 130, size: 92 }, { plant: fanCoral, every: 210, size: 80 }, { plant: kelp, every: 170, size: 190 }] },
    {
      base: 322,
      swell: 14,
      length: 980,
      grow: [{ plant: coral, every: 330, size: 120 }, { plant: fanCoral, every: 420, size: 100 }, { plant: rock, every: 510, size: 70 }],
      put: [[kelp, 40, 330], [kelp, 82, 250], [kelp, 760, 260], [kelp, 1480, 340], [kelp, 1530, 260], [kelp, 2200, 320], [kelp, 2950, 330], [kelp, 3010, 240]],
    },
  ],
  things: [{ kind: "beam", on: 0, x: 1010, up: 122, size: 420 }, { kind: "wreck", on: 2, x: 1660, up: -6, size: 460 }],
  vessels: [
    { kind: "liner", up: 112, size: 560, seconds: 150, delay: -62, pages: [0, 0] },
    { kind: "boat", up: 118, size: 250, seconds: 90, delay: -20, pages: [0, 0] },
    { kind: "boat", y: 24, size: 300, seconds: 70, delay: -24, pages: [1, 3] },
    { kind: "diver", y: 40, size: 130, left: true, seconds: 58, delay: -20, pages: [2, 5] },
    { kind: "boat", y: 34, size: 380, left: true, seconds: 84, delay: -32, pages: [5, 7] },
    { kind: "diver", y: 50, size: 170, seconds: 66, delay: -26, pages: [7, 8] },
  ],
  creatures: [
    { animal: "dolphin", on: "air", x: 47, y: 72, size: 120, move: { kind: "leap", seconds: 9 }, pages: [0, 0] },
    { animal: "dolphin", on: "air", x: 82, y: 74, size: 88, move: { kind: "leap", seconds: 11 }, pages: [0, 0] },
    { animal: "damselfish", on: "air", x: 0, y: 46, size: 40, group: [[1.6, 0.8], [-1.5, 0.6], [0.4, 1.7], [2.9, -0.2]], move: { kind: "cross", seconds: 30 }, pages: [1, 3] },
    { animal: "turtle", on: "air", x: 0, y: 58, size: 120, move: { kind: "cross", seconds: 46, delay: -20 }, pages: [1, 3] },
    { animal: "butterflyfish", on: "air", x: 0, y: 78, size: 46, left: true, group: [[1.7, 0.5]], move: { kind: "cross", seconds: 36, delay: -9 }, pages: [1, 4] },
    { animal: "seahorse", on: 2, x: 620, y: 46, size: 60, move: { kind: "breathe" }, pages: [1, 4] },
    { animal: "tuna", on: "air", x: 0, y: 44, size: 74, group: [[1.2, 0.5], [-1.2, 0.4], [0.2, 1], [2.3, 0.1], [-2.2, 0.9], [1.5, 1.4]], move: { kind: "cross", seconds: 26, delay: -8 }, pages: [3, 5] },
    { animal: "manta", on: "air", x: 0, y: 62, size: 170, left: true, move: { kind: "cross", seconds: 48, delay: -22 }, pages: [3, 6] },
    { animal: "whale", on: "air", x: 0, y: 26, size: 620, move: { kind: "cross", seconds: 95, delay: -42 }, pages: [4, 6] },
    { animal: "octopus", on: 2, x: 1700, y: 10, size: 104, move: { kind: "breathe" }, pages: [4, 8] },
    { animal: "shark", on: "air", x: 0, y: 62, size: 230, move: { kind: "cross", seconds: 40, delay: -12 }, pages: [5, 7] },
    { animal: "anglerfish", on: "air", x: 0, y: 70, size: 130, move: { kind: "cross", seconds: 64, delay: -30 }, pages: [7, 8] },
    { animal: "anglerfish", on: "air", x: 0, y: 24, size: 70, left: true, move: { kind: "cross", seconds: 80, delay: -60 }, pages: [8, 8] },
  ],
};
export default ocean;
