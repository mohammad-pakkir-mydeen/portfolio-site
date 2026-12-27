import type { ComponentType } from "react";
import { flushSync } from "react-dom";
import { nav } from "./content";
import { createStore } from "./store";
import { noteEvent, visit } from "./trace/trace";

/**
 * Every entry of the menu is a page of its own with an address (#lab). Only the first page comes with the site.
 * The others load in the background, and a page that was open stays in memory, so changing is instant.
 * The visitor can also see all pages below each other in one scroll. Addresses, menu and keys work the same there.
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

export type View = "pages" | "scroll";
const STORAGE_KEY = "portfolio-view";

/** `opened` is in the order of the menu. */
export const pageStore = createStore({
  id: fromAddress(),
  opened: [fromAddress()],
  view: (localStorage.getItem(STORAGE_KEY) === "scroll" ? "scroll" : "pages") as View,
});
export const usePage = () => pageStore.use().id;
export const useView = () => pageStore.use().view;

const loadAll = () => Promise.all(pageIds.map(loadPage));
const upTo = (id: string) => pageIds.slice(0, pageIds.indexOf(id) + 1);
const topOf = (id: string) => document.getElementById(`page-${id}`)!.getBoundingClientRect().top + scrollY;

/** How far each page was read when the visitor jumped away, counted from the top of that page. */
const scrolled: Record<string, number> = {};
let wanted = pageStore.get().id;

/** Never glides over the pages in between. */
const jump = (id: string, offset: number) => scrollTo({ top: topOf(id) + offset, behavior: "instant" });

async function show(id: string, offset: number) {
  wanted = id;
  try {
    await (pageStore.get().view === "scroll" ? Promise.all(upTo(id).map(loadPage)) : loadPage(id));
  } catch {
    location.reload(); // The site was updated and this file is gone. The address already names the page.
    return;
  }
  const from = pageStore.get();
  if (wanted !== id || from.id === id) return; // Another click was faster.
  scrolled[from.id] = scrollY - topOf(from.id);
  const inOneScroll = from.view === "scroll";
  if (!inOneScroll) document.documentElement.dataset.way = pageIds.indexOf(id) > pageIds.indexOf(from.id) ? "on" : "back";
  const opened = pageIds.filter((other) => from.opened.includes(other) || (inOneScroll ? upTo(id).includes(other) : other === id));
  flushSync(() => pageStore.set({ ...from, id, opened }));
  document.documentElement.dataset.late = ""; // The name on the first page rises only once.
  jump(id, offset);
  if (inOneScroll) document.getElementById(`page-${id}`)!.animate({ opacity: [0, 1] }, 300);
  visit.enter(id, performance.now());
}

/** Changes between single pages and one scroll. The visitor stays at the same place of the same page. */
export async function changeView(view: View) {
  try {
    if (view === "scroll") await loadAll();
  } catch {
    return; // Offline. The pages that are here still work.
  }
  const from = pageStore.get();
  if (from.view === view) return;
  const offset = scrollY - topOf(from.id);
  delete document.documentElement.dataset.way; // No page slides in.
  document.documentElement.dataset.late = "";
  flushSync(() => pageStore.set({ ...from, view, opened: view === "scroll" ? pageIds : from.opened }));
  jump(from.id, offset);
  localStorage.setItem(STORAGE_KEY, view);
  noteEvent(`view: ${view}`);
}

/** In one scroll, the page in the middle of the screen is the current one. */
export function followScroll() {
  const observer = new IntersectionObserver(
    (entries) => {
      const id = entries.filter((entry) => entry.isIntersecting).at(-1)?.target.id.slice("page-".length);
      const from = pageStore.get();
      if (!id || id === from.id || wanted !== from.id) return; // Or a jump is on its way.
      wanted = id;
      pageStore.set({ ...from, id });
      history.replaceState(null, "", `#${id}`);
      visit.enter(id, performance.now());
    },
    { rootMargin: "-50% 0px" }
  );
  document.querySelectorAll(".page").forEach((page) => observer.observe(page));
  return () => observer.disconnect();
}

/** Before the site is shown: what the address asks for. In one scroll that includes everything above it. */
export async function loadFirst() {
  const from = pageStore.get();
  if (from.id === pageIds[0]) return;
  if (from.view === "pages") return loadPage(from.id);
  await loadAll();
  pageStore.set({ ...from, opened: pageIds });
}

/** In one scroll, pages are added at the end as soon as all before them are there. */
function grow() {
  const from = pageStore.get();
  const missing = pageIds.findIndex((id) => !loaded[id]);
  const opened = missing < 0 ? pageIds : pageIds.slice(0, missing);
  if (from.view === "scroll" && opened.length > from.opened.length) pageStore.set({ ...from, opened });
}

/** Opens a page. On the page itself it scrolls to the top. */
export function goTo(id: string) {
  if (!pageIds.includes(id)) return;
  if (id === wanted) return void scrollTo({ top: topOf(id) });
  history.pushState(null, "", `#${id}`);
  void show(id, 0);
}

export function goBy(step: number) {
  const next = pageIds[pageIds.indexOf(wanted) + step];
  if (next) goTo(next);
}

const typing = "input, textarea, select, dialog, [role=menu], [contenteditable]";
/** They use the arrow keys too. Someone who clicked one with the mouse still expects the arrows to change the page. */
const choosing = "input:is([type=radio], [type=checkbox], [type=range])";
let withMouse = true;

export function followAddress() {
  history.scrollRestoration = "manual";
  addEventListener("popstate", () => {
    const id = fromAddress();
    if (id !== wanted) void show(id, scrolled[id] ?? 0);
  });
  addEventListener("pointerdown", () => (withMouse = true), { capture: true, passive: true });
  addEventListener("keydown", (event) => {
    if (event.key === "Tab") withMouse = false;
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return;
    const target = event.target as Element;
    if (target.closest?.(typing) && !(withMouse && target.matches(choosing))) return;
    if (document.querySelector("dialog[open], [aria-modal=true], [data-looking]")) return;
    event.preventDefault();
    goBy(event.key === "ArrowRight" ? 1 : -1);
  });
  visit.enter(pageStore.get().id, 0);
  document.addEventListener("visibilitychange", () => visit.enter(document.hidden ? null : pageStore.get().id, performance.now()));
  const inOneScroll = pageStore.get().view === "scroll";
  if (inOneScroll) jump(wanted, 0);
  // One after another when the browser has nothing else to do. Single pages: the neighbours first.
  const at = pageIds.indexOf(pageStore.get().id);
  const queue = pageIds.filter((id) => !loaded[id]);
  if (!inOneScroll) queue.sort((a, b) => Math.abs(pageIds.indexOf(a) - at) - Math.abs(pageIds.indexOf(b) - at));
  const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 300));
  const next = () => {
    const id = queue.shift();
    if (id) idle(() => void loadPage(id).then(grow, () => {}).then(next));
  };
  setTimeout(next, inOneScroll ? 0 : 1500);
}
