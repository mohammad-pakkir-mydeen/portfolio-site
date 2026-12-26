import type { EnvironmentName } from "../environment";
import { drawLayer, groundOf, type Land } from "./land";

const loaders: Record<EnvironmentName, () => Promise<{ default: Land }>> = {
  forest: () => import("./lands/forest"),
  farm: () => import("./lands/farm"),
  ocean: () => import("./lands/ocean"),
  desert: () => import("./lands/desert"),
  winter: () => import("./lands/winter"),
  autumn: () => import("./lands/autumn"),
};

export interface DrawnLand extends Land {
  paths: ReturnType<typeof drawLayer>[];
  grounds: ReturnType<typeof groundOf>[];
  frontPath?: string;
}

export const drawn: Partial<Record<EnvironmentName, DrawnLand>> = {};

/** Load before switching, so the new place is there at once. */
export async function loadLand(name: EnvironmentName) {
  if (drawn[name]) return;
  const land = (await loaders[name]()).default;
  const grounds = land.layers.map(groundOf);
  drawn[name] = { ...land, paths: land.layers.map(drawLayer), grounds, frontPath: land.front?.(grounds[2]) };
}
