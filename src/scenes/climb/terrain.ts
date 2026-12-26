import type { RefObject } from "react";
import * as THREE from "three";
import { climb } from "../../content";

export const RADIUS = 15;
const PEAK = 13;
const TURN = 0.62; // Angle between two camps, in radians

/** Where the hiker is. One object that every part of the scene reads in each frame. */
export interface Progress {
  at: number;
  time: number;
  place: THREE.Vector3;
}
export type ProgressRef = RefObject<Progress>;

/** Height of the ground at a place. Everything on the mountain uses it, so it always fits. */
export function ground(x: number, z: number): number {
  const r = Math.hypot(x, z);
  const slope = Math.max(0, 1 - r / RADIUS);
  const angle = Math.atan2(z, x);
  const ridges = Math.sin(angle * 5 + r * 0.35) * 0.5 + Math.sin(angle * 9 - r * 0.6) * 0.25;
  const bumps = Math.sin(x * 1.3 + z * 0.7) * Math.cos(z * 1.1 - x * 0.4) * 0.3 + Math.sin(x * 2.9) * Math.sin(z * 2.6) * 0.12;
  return PEAK * Math.pow(slope, 1.45) + (ridges * 1.1 + bumps) * Math.min(1, r / 5) * (0.35 + slope);
}

/** The place where the slope has this height, seen from the middle of the mountain. */
const radiusAt = (height: number) => RADIUS * (1 - Math.pow(height, 1 / 1.45));

function buildPath() {
  const heights = [0.05, ...climb.map((camp) => camp.height)];
  // First a smooth line in angle and height, then put every point of it on the ground.
  const plan = new THREE.CatmullRomCurve3(heights.map((height, i) => new THREE.Vector3(i, height * 10, 0)));
  const count = climb.length * 40;
  return Array.from({ length: count + 1 }, (_, i) => {
    const at = plan.getPoint(i / count);
    const [angle, r] = [at.x * TURN, radiusAt(at.y / 10)];
    const [x, z] = [Math.cos(angle) * r, Math.sin(angle) * r];
    return new THREE.Vector3(x, ground(x, z), z);
  });
}

export const path = buildPath();

function indexAt(position: number): [number, number] {
  const at = THREE.MathUtils.clamp((position / climb.length) * (path.length - 1), 0, path.length - 1);
  const index = Math.min(Math.floor(at), path.length - 2);
  return [index, at - index];
}

/** The place on the path for a panel position, such as 2.5 for halfway between camps 2 and 3. */
export function placeAt(position: number, target: THREE.Vector3) {
  const [index, rest] = indexAt(position);
  return target.lerpVectors(path[index], path[index + 1], rest);
}

/** The direction to walk in, as a turn around the vertical axis. */
export function headingAt(position: number): number {
  const [index] = indexAt(position);
  const [from, to] = [path[Math.max(index - 2, 0)], path[Math.min(index + 3, path.length - 1)]];
  return Math.atan2(to.x - from.x, to.z - from.z);
}

const lengths = path.reduce<number[]>((all, point, i) => [...all, i ? all[i - 1] + point.distanceTo(path[i - 1]) : 0], []);

/** How far the hiker has walked. */
export function walkedAt(position: number): number {
  const [index, rest] = indexAt(position);
  return THREE.MathUtils.lerp(lengths[index], lengths[index + 1], rest);
}

/** Places along the path with the same distance between them. */
export function stepsAlong(distance: number): THREE.Vector3[] {
  const steps: THREE.Vector3[] = [];
  let index = 0;
  for (let walked = 0; walked < lengths[lengths.length - 1]; walked += distance) {
    while (lengths[index + 1] < walked) index++;
    const rest = (walked - lengths[index]) / (lengths[index + 1] - lengths[index]);
    steps.push(new THREE.Vector3().lerpVectors(path[index], path[index + 1], rest));
  }
  return steps;
}

/** A place next to a camp: `back` along the way the hiker came, and `up` the slope. */
export function besideCamp(camp: number, back: number, up: number): THREE.Vector3 {
  const place = placeAt(camp + 1, new THREE.Vector3());
  const r = Math.hypot(place.x, place.z);
  const angle = Math.atan2(place.z, place.x) - back / r;
  const [x, z] = [Math.cos(angle) * (r - up), Math.sin(angle) * (r - up)];
  return new THREE.Vector3(x, ground(x, z), z);
}

export function groundNormal(x: number, z: number): THREE.Vector3 {
  const e = 0.08;
  return new THREE.Vector3(ground(x - e, z) - ground(x + e, z), 2 * e, ground(x, z - e) - ground(x, z + e)).normalize();
}

/** Random numbers that are the same on every visit. */
export function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}
