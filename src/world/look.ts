import { changeEnvironment } from "../environment";
import { pageIds, pageStore } from "../pages";
import { createStore } from "../store";
import { animals, type AnimalName } from "./animals";
import { placeToSee } from "./land";
import { drawn } from "./lands";

/**
 * While the field guide is open the visitor looks at the land. They walk through it without leaving the page
 * they were reading: this is the step of the land that is shown instead of the one of the page. Null: not looking.
 */
export const lookStore = createStore<number | null>(null);

export function startLooking() {
  lookStore.set(pageIds.indexOf(pageStore.get().id));
  document.documentElement.dataset.looking = "";
}

export function stopLooking() {
  unmark();
  lookStore.set(null);
  delete document.documentElement.dataset.looking;
}

export function walk(step: number) {
  const at = lookStore.get();
  if (at !== null) lookStore.set(Math.min(pageIds.length - 1, Math.max(0, at + step)));
}

/** The animal with the ring around it. */
export const markedStore = createStore<AnimalName | null>(null);
let held: Animation | undefined;

export function unmark() {
  document.querySelectorAll("[data-marked]").forEach((node) => node.removeAttribute("data-marked"));
  held?.play();
  held = undefined;
  markedStore.set(null);
}

/** Those that swim, fly, walk or jump come to the middle of the screen and wait there until they are touched. */
function bringIntoView(creature: HTMLElement) {
  const way = creature.querySelector<HTMLElement>(".creature-way")!;
  const animation = way.getAnimations()[0];
  if (!animation) return; // Reduced motion: it already stands on the screen.
  const { delay = 0, duration } = animation.effect!.getTiming();
  held = animation;
  animation.pause();
  let share = 0;
  if (creature.classList.contains("leap")) share = 0.42;
  else if (creature.classList.contains("cross")) {
    const size = way.offsetWidth;
    share = (0.38 * innerWidth + 3.5 * size) / (innerWidth + 8 * size); // See @keyframes cross.
    if (creature.dataset.left) share = 1 - share;
  } else if (creature.classList.contains("circle")) return;
  const time = delay + Number(duration) * share;
  animation.currentTime = time < 0 ? time + Number(duration) : time; // Before 0 it would not have started.
}

let wanted: AnimalName | null = null;

/** Goes to the place of this animal and draws a ring around it. */
export async function showAnimal(name: AnimalName) {
  wanted = name;
  await changeEnvironment(animals[name].home);
  const land = drawn[animals[name].home];
  if (wanted !== name || !land || lookStore.get() === null) return;
  const place = placeToSee(land, name, lookStore.get()!, pageIds.length, innerWidth, innerHeight);
  if (!place) return;
  lookStore.set(place.page);
  // The new land appears with the next picture of the browser, or a little later when the look changes.
  for (let wait = 0; wait < 60; wait++) {
    await new Promise(requestAnimationFrame);
    if (wanted !== name || lookStore.get() === null) return;
    const creature = document.querySelector<HTMLElement>(`.world [data-creature="${place.index}"]`);
    const body = creature?.querySelector<HTMLElement>(`[data-animal="${name}"]`);
    if (!creature || !body) continue;
    unmark();
    bringIntoView(creature);
    body.dataset.marked = "";
    markedStore.set(name);
    return;
  }
}
