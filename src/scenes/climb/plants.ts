import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { PlantKind, Plants } from "./climates";
import { besideCamp, ground, path, RADIUS, seeded } from "./terrain";
import { climb } from "../../content";

const LEAF = "#ffffff"; // The real colour comes from the tint of each plant.

function part(geometry: THREE.BufferGeometry, color: string | THREE.Color, place: [number, number, number], turn: [number, number, number] = [0, 0, 0]) {
  const result = geometry.index ? geometry.toNonIndexed() : geometry;
  result.rotateX(turn[0]).rotateZ(turn[2]).rotateY(turn[1]).translate(...place);
  const { r, g, b } = new THREE.Color(color);
  const count = result.getAttribute("position").count;
  result.setAttribute("color", new THREE.Float32BufferAttribute(Array.from({ length: count }, () => [r, g, b]).flat(), 3));
  return result;
}

const trunk = (height: number, wood: THREE.Color) =>
  part(new THREE.CylinderGeometry(0.035, 0.05, height, 5), wood, [0, height / 2, 0]);

const shapes: Record<PlantKind, (wood: THREE.Color) => THREE.BufferGeometry[]> = {
  round: (wood) => [
    trunk(0.4, wood),
    part(new THREE.IcosahedronGeometry(0.3, 0), LEAF, [0, 0.58, 0]),
    part(new THREE.IcosahedronGeometry(0.2, 0), LEAF, [0.2, 0.46, 0.08]),
    part(new THREE.IcosahedronGeometry(0.18, 0), LEAF, [-0.17, 0.5, -0.08]),
  ],
  pine: (wood) => [
    trunk(0.25, wood),
    part(new THREE.ConeGeometry(0.3, 0.45, 6), LEAF, [0, 0.4, 0]),
    part(new THREE.ConeGeometry(0.23, 0.4, 6), LEAF, [0, 0.64, 0]),
    part(new THREE.ConeGeometry(0.15, 0.34, 6), LEAF, [0, 0.87, 0]),
  ],
  snowyPine: (wood) => [
    trunk(0.25, wood),
    ...[0.4, 0.64, 0.87].flatMap((y, i) => {
      const [width, height] = [0.3 - i * 0.075, 0.45 - i * 0.055];
      return [
        part(new THREE.ConeGeometry(width, height, 6), "#3f6b5a", [0, y, 0]),
        part(new THREE.ConeGeometry(width * 0.72, height * 0.66, 6), "#f4f9ff", [0, y + height * 0.2, 0]),
      ];
    }),
  ],
  palm: (wood) => [
    part(new THREE.CylinderGeometry(0.03, 0.05, 0.9, 5), wood, [0.06, 0.44, 0], [0, 0, -0.14]),
    ...Array.from({ length: 7 }, (_, i) => {
      const angle = (i / 7) * Math.PI * 2;
      const leaf = new THREE.ConeGeometry(0.09, 0.55, 3).scale(1, 1, 0.3);
      return part(leaf, LEAF, [0.12 + Math.cos(angle) * 0.23, 0.84, -Math.sin(angle) * 0.23], [0, angle, -Math.PI / 2 - 0.45]);
    }),
  ],
  cactus: () => [
    part(new THREE.CapsuleGeometry(0.08, 0.5, 2, 7), LEAF, [0, 0.32, 0]),
    part(new THREE.CapsuleGeometry(0.05, 0.12, 2, 6), LEAF, [0.13, 0.32, 0], [0, 0, Math.PI / 2]),
    part(new THREE.CapsuleGeometry(0.05, 0.16, 2, 6), LEAF, [0.2, 0.43, 0]),
    part(new THREE.CapsuleGeometry(0.045, 0.1, 2, 6), LEAF, [-0.12, 0.24, 0], [0, 0, Math.PI / 2]),
    part(new THREE.CapsuleGeometry(0.045, 0.12, 2, 6), LEAF, [-0.18, 0.33, 0]),
  ],
  rock: () => [part(new THREE.DodecahedronGeometry(0.2, 0).scale(1.2, 0.7, 1), LEAF, [0, 0.06, 0])],
};

export function plantGeometry({ kind, tints }: Plants) {
  // The tint colours the whole plant, so take it out of the wood first.
  const wood = new THREE.Color("#8a6a48");
  const tint = new THREE.Color(tints[0]);
  wood.setRGB(wood.r / tint.r, wood.g / tint.g, wood.b / tint.b);
  const pieces = shapes[kind](wood).map((piece) => piece.deleteAttribute("uv"));
  const geometry = mergeGeometries(pieces);
  pieces.forEach((piece) => piece.dispose());
  return geometry;
}

const camps = climb.map((_, i) => besideCamp(i, 0.4, 0.6));
const isFree = (x: number, z: number) =>
  path.every((point) => Math.hypot(point.x - x, point.z - z) > 0.65) &&
  camps.every((camp) => Math.hypot(camp.x - x, camp.z - z) > 1.25);

/** Finds places for the plants, away from the path and the camps. */
export function scatter({ count, between: [from, to] }: Plants, seed: number) {
  const random = seeded(seed);
  const places: { place: THREE.Vector3; size: number; turn: number; tint: number }[] = [];
  for (let tries = 0; places.length < count && tries < count * 30; tries++) {
    const [angle, r] = [random() * Math.PI * 2, RADIUS * 0.92 * Math.sqrt(random())];
    const [x, z] = [Math.cos(angle) * r, Math.sin(angle) * r];
    const y = ground(x, z);
    if (y < from || y > to || !isFree(x, z)) continue;
    places.push({ place: new THREE.Vector3(x, y - 0.03, z), size: 0.75 + random() * 0.6, turn: random() * 6.3, tint: random() });
  }
  return places;
}
