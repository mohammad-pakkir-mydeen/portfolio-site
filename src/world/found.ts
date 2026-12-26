import { createStore } from "../store";
import { noteEvent } from "../trace/trace";
import { animals, animalNames, type AnimalName } from "./animals";

const STORAGE_KEY = "portfolio-animals";

function saved(): AnimalName[] {
  try {
    const names: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(names) ? animalNames.filter((name) => names.includes(name)) : [];
  } catch {
    return [];
  }
}

/** The animals this visitor has found. Kept in this browser only. */
export const foundStore = createStore<AnimalName[]>(saved());

export function find(name: AnimalName) {
  const found = foundStore.get();
  if (found.includes(name)) return false;
  noteEvent(`spotted: ${animals[name].name}`);
  foundStore.set([...found, name]);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(foundStore.get()));
  return true;
}
