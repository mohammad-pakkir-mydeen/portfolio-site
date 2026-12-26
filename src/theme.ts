import { flushSync } from "react-dom";
import { createStore } from "./store";
import { noteEvent } from "./trace/trace";

/** The light: evening or day. The environment decides everything else. */
export const themes = [
  { id: "night", label: "Evening" },
  { id: "day", label: "Day" },
] as const;

export type ThemeName = (typeof themes)[number]["id"];

const STORAGE_KEY = "portfolio-theme";

export interface Origin {
  x: number;
  y: number;
}

/** Changes the look of the page. Where the browser can, the new look spreads out from the given point. */
export function reveal(change: () => void, origin?: Origin) {
  const apply = () => flushSync(change);
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || calm) return apply();

  const { x, y } = origin ?? { x: innerWidth / 2, y: 0 };
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document
    .startViewTransition(apply)
    .ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 700, easing: "cubic-bezier(0.6, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }
      )
    )
    .catch(() => {}); // A second switch cancels the first animation. The look itself is set.
}

const saved = localStorage.getItem(STORAGE_KEY);
const store = createStore<ThemeName>(themes.find((theme) => theme.id === saved)?.id ?? "night");
/** The 3D scenes read it too, to match their lights. */
export const useTheme = store.use;

export function changeTheme(next: ThemeName, origin?: Origin) {
  if (store.get() === next) return;
  noteEvent(`light: ${next}`);
  reveal(() => {
    store.set(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.dataset.theme = next;
  }, origin);
}
