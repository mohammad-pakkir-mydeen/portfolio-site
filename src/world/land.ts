import type { AnimalName } from "./animals";
import { HEIGHT, n, seeded, WIDTH, type Drawing } from "./draw";

export type Plant = (x: number, y: number, s: number, random: () => number) => Drawing;

export interface Layer {
  base: number;
  /** Height and length of the hills. */
  swell: number;
  length: number;
  sharp?: boolean;
  /** Plants all along the layer. */
  grow?: { plant: Plant; every: number; size: number; from?: number; to?: number }[];
  /** Single things at one place. */
  put?: [Plant, x: number, size: number][];
  /** Grass, fences and other rows. */
  rows?: ((at: (x: number) => number) => string)[];
}

export type Move =
  | { kind: "walk"; by: number; seconds: number }
  | { kind: "cross"; seconds: number; delay?: number }
  | { kind: "circle"; seconds: number }
  | { kind: "leap"; seconds: number }
  | { kind: "breathe" };

export interface Creature {
  animal: AnimalName;
  /** The layer it stands on, or the open sky or water. */
  on: 0 | 1 | 2 | "air";
  /** On land in units of the layer. In the air in % of the screen. */
  x: number;
  y?: number;
  size: number;
  left?: boolean;
  move?: Move;
  /** A group: the places of the others beside the first, in shares of its size. */
  group?: [number, number][];
  /** Only on these pages, counted from 0. Used in the sea, where every page is deeper. */
  pages?: [number, number];
}

/** Things that move but are no animals. They have a drawing of their own in Thing.tsx. */
export interface Thing {
  kind: "sails" | "beam" | "smoke" | "tractor";
  on: 0 | 1 | 2;
  x: number;
  up: number;
  size: number;
}

export interface Land {
  layers: Layer[];
  creatures: Creature[];
  things?: Thing[];
  /** Grass in front of everything, which moves in the wind. */
  front?: (at: (x: number) => number) => string;
  sea?: boolean;
}

export function groundOf({ base, swell, length, sharp }: Layer, seed: number) {
  return (x: number) => {
    const turn = (x / length) * Math.PI * 2 + seed;
    const wave = sharp
      ? (Math.asin(Math.sin(turn)) * 2) / Math.PI + Math.sin(turn * 2.7) * 0.22 + Math.sin(turn * 6.1) * 0.07
      : Math.sin(turn) * 0.7 + Math.sin(turn * 0.53 + 1) * 0.3;
    return base - wave * swell;
  };
}

/** Turns one layer into at most three paths. */
export function drawLayer(layer: Layer, seed: number): Required<Drawing> {
  const at = groundOf(layer, seed);
  const random = seeded(seed + 3);
  const result = { body: `M0 ${HEIGHT}`, light: "", glow: "" };
  for (let x = 0; x <= WIDTH; x += layer.sharp ? 16 : 25) result.body += `L${x} ${n(at(x))}`;
  result.body += `L${WIDTH} ${HEIGHT}Z`;
  const add = (plant: Plant, x: number, size: number) => {
    const { body, light = "", glow = "" } = plant(x, at(x), size, random);
    result.body += body;
    result.light += light;
    result.glow += glow;
  };
  for (const { plant, every, size, from = 0, to = WIDTH } of layer.grow ?? []) {
    for (let x = from + every * 0.4; x < to; x += every * (0.55 + random() * 0.9)) add(plant, x, size * (0.72 + random() * 0.5));
  }
  for (const [plant, x, size] of layer.put ?? []) add(plant, x, size);
  for (const row of layer.rows ?? []) result.body += row(at);
  return result;
}
