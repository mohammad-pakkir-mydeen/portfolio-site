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
  kind: "sails" | "beam" | "smoke" | "tractor" | "wreck";
  on: 0 | 1 | 2;
  x: number;
  up: number;
  size: number;
}

/** They cross the sea like the big animals, but nobody has to find them. Drawings in Vessel.tsx. */
export interface Vessel {
  kind: "boat" | "diver" | "liner";
  /** From the top in % of the screen, or, for the one on the surface, above the bottom in units. */
  y?: number;
  up?: number;
  size: number;
  left?: boolean;
  seconds: number;
  delay: number;
  pages: [number, number];
}

/** It follows the hills from one place to another and back. Drawings in Vehicles.tsx. */
export interface Vehicle {
  kind: "jeep" | "camper" | "pickup" | "snowmobile" | "train";
  on: 0 | 1 | 2;
  from: number;
  to: number;
  size: number;
  seconds: number;
  /** Negative: it is already on its way when the visitor comes. */
  delay?: number;
}

/** Where a vehicle of this size stands on the ground: how high, and how much it leans. */
export function standOn(ground: (x: number) => number, x: number, size: number) {
  const back = ground(x - size * 0.32);
  const front = ground(x + size * 0.32);
  return { y: (back + front) / 2, lean: (Math.atan2(front - back, size * 0.64) * 180) / Math.PI };
}

export interface Land {
  vessels?: Vessel[];
  vehicles?: Vehicle[];
  layers: Layer[];
  creatures: Creature[];
  things?: Thing[];
  /** Grass in front of everything, which moves in the wind. */
  front?: (at: (x: number) => number) => string;
  sea?: boolean;
}

/** How far each layer moves to the left per page, in units of the drawings. The same as in world.css. */
export const STEP = [60, 120, 200];
/** One unit of the drawings in pixels: --u in world.css. */
const unitOf = (width: number, height: number) => Math.max(width * 0.000625, height * 0.001056);

/** The page on which an animal of this land can be seen best, as near as possible to `page`. */
export function placeToSee({ creatures }: Land, animal: AnimalName, page: number, pageCount: number, width: number, height: number) {
  const unit = unitOf(width, height);
  const places = creatures.flatMap((creature, index) => {
    if (creature.animal !== animal) return [];
    const [first, last] = creature.pages ?? [0, pageCount - 1];
    return Array.from({ length: last - first + 1 }, (_, i) => first + i).flatMap((at) => {
      if (creature.on === "air") return [{ index, page: at, off: 0 }];
      const middle = (creature.x + creature.size / 2 - at * STEP[creature.on]) * unit;
      // 0 in the middle of the screen, 1 at its edge.
      const off = Math.abs(middle / width - 0.5) * 2;
      return off < 0.86 ? [{ index, page: at, off }] : [];
    });
  });
  places.sort((a, b) => Math.abs(a.page - page) - Math.abs(b.page - page) || a.off - b.off);
  return places[0];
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
