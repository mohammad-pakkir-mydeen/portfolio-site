/**
 * The opening: the sun rises, the hills come up one after another, and the name rises across the sky.
 * index.html sets [data-opening] before the first paint, only for the first page and never for people who ask for less motion.
 * All of its motion is in opening.css. Nothing lies over the page, so it can be used at once.
 */
const root = document.documentElement;
/** From the moment React takes over until everything stands still. */
const LENGTH_MS = 3000;
/** Starting 3D takes the graphics card, so it waits until the land has arrived. */
export const LAND_MS = 900;

export const isOpening = () => root.dataset.opening !== undefined;

/** The plain HTML page has already played a part of the opening. React goes on from there. */
export function continueOpening() {
  if (!isOpening()) return;
  const painted = performance.getEntriesByName("first-contentful-paint")[0]?.startTime;
  root.style.setProperty("--since", `${painted ? performance.now() - painted : 0}ms`);
  setTimeout(endOpening, LENGTH_MS);
}

export function endOpening() {
  delete root.dataset.opening;
}
