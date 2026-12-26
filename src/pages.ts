import type { ComponentType } from "react";
import { flushSync } from "react-dom";
import { nav } from "./content";
import { createStore } from "./store";
import { visit } from "./trace/trace";

/**
 * Every entry of the menu is a page of its own with an address (#lab). Only the first page comes with the site.
 * The others load in the background, and a page that was open stays in memory, so changing is instant.
 */
const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  about: () => import("./sections/About/About"),
  climb: () => import("./sections/Climb/Climb"),
  lab: () => import("./sections/Lab/Lab"),
  experience: () => import("./sections/Experience/Experience"),
  projects: () => import("./sections/Projects/Projects"),
  skills: () => import("./sections/Skills/Skills"),
  achievements: () => import("./sections/Achievements/Achievements"),
  contact: () => import("./sections/Contact/Contact"),
};

export const pageIds = nav.map((item) => item.id);
export const pageLabel = (id: string) => nav.find((item) => item.id === id)!.label;

const fromAddress = () => {
  const id = location.hash.slice(1);
  return pageIds.includes(id) ? id : pageIds[0];
};

/** App adds the first page. */
export const loaded: Record<string, ComponentType> = {};

export async function loadPage(id: string) {
  loaded[id] ??= (await loaders[id]()).default;
}

export const pageStore = createStore({ id: fromAddress(), opened: [fromAddress()] });
export const usePage = () => pageStore.use().id;

const scrolled: Record<string, number> = {};
let wanted = pageStore.get().id;

async function show(id: string, top: number) {
  wanted = id;
  try {
    await loadPage(id);
  } catch {
    location.reload(); // The site was updated and this file is gone. The address already names the page.
    return;
  }
  const from = pageStore.get();
  if (wanted !== id || from.id === id) return; // Another click was faster.
  scrolled[from.id] = scrollY;
  document.documentElement.dataset.way = pageIds.indexOf(id) > pageIds.indexOf(from.id) ? "on" : "back";
  flushSync(() => pageStore.set({ id, opened: from.opened.includes(id) ? from.opened : [...from.opened, id] }));
  document.documentElement.dataset.late = ""; // The name on the first page rises only once.
  scrollTo({ top, behavior: "instant" });
  visit.enter(id, performance.now());
}

/** Opens a page. On the page itself it scrolls to the top. */
export function goTo(id: string) {
  if (!pageIds.includes(id)) return;
  if (id === wanted) return void scrollTo({ top: 0 });
  history.pushState(null, "", `#${id}`);
  void show(id, 0);
}

export function goBy(step: number) {
  const next = pageIds[pageIds.indexOf(wanted) + step];
  if (next) goTo(next);
}

const typing = "input, textarea, select, dialog, [role=application], [role=menu], [contenteditable]";

export function followAddress() {
  history.scrollRestoration = "manual";
  addEventListener("popstate", () => {
    const id = fromAddress();
    if (id !== wanted) void show(id, scrolled[id] ?? 0);
  });
  addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
    if ((event.target as Element).closest?.(typing) || document.querySelector("dialog[open], [aria-modal=true]")) return;
    if (event.key === "ArrowRight") goBy(1);
    if (event.key === "ArrowLeft") goBy(-1);
  });
  visit.enter(pageStore.get().id, 0);
  document.addEventListener("visibilitychange", () => visit.enter(document.hidden ? null : pageStore.get().id, performance.now()));
  // The neighbours first, then the rest, one after another when the browser has nothing else to do.
  const at = pageIds.indexOf(pageStore.get().id);
  const queue = pageIds.filter((id) => !loaded[id]).sort((a, b) => Math.abs(pageIds.indexOf(a) - at) - Math.abs(pageIds.indexOf(b) - at));
  const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 300));
  const next = () => {
    const id = queue.shift();
    if (id) idle(() => void loadPage(id).catch(() => {}).then(next));
  };
  setTimeout(next, 1500);
}
