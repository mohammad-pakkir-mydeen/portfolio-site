import { createStore } from "./store";
import { reveal, type Origin } from "./theme";
import { noteEvent } from "./trace/trace";
import { loadLand } from "./world/lands";

/**
 * Where the visitor is. An environment decides everything that is seen: land and animals (world/lands), colours, type,
 * cards and buttons (environments.css), the mountain (scenes/climb/climates.ts) and the 3D lights (scenes/ThemeLights.tsx).
 */
export const environments = [
  { id: "forest", label: "Forest" },
  { id: "farm", label: "Farm" },
  { id: "ocean", label: "Ocean" },
  { id: "desert", label: "Desert" },
  { id: "winter", label: "Winter" },
  { id: "autumn", label: "Autumn" },
] as const;

export type EnvironmentName = (typeof environments)[number]["id"];

const STORAGE_KEY = "portfolio-environment";
export const FIRST: EnvironmentName = "forest"; // index.html has the same.

const saved = localStorage.getItem(STORAGE_KEY);
const store = createStore<EnvironmentName>(environments.find((environment) => environment.id === saved)?.id ?? FIRST);
export const useEnvironment = store.use;

let wanted = store.get();

/** Loads the new place first, then the whole page turns into it, starting at `origin`. */
export async function changeEnvironment(next: EnvironmentName, origin?: Origin) {
  wanted = next;
  await loadLand(next).catch(() => {}); // Offline there is still the sky and the colours.
  if (wanted !== next || store.get() === next) return;
  noteEvent(`environment: ${next}`);
  reveal(() => {
    store.set(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.dataset.environment = next;
  }, origin);
}
