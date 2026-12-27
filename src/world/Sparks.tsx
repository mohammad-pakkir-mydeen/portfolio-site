import { useEffect, useRef, useState } from "react";
import { useEnvironment, type EnvironmentName } from "../environment";
import { animals, animalNames, type AnimalName } from "./animals";
import { find, foundStore } from "./found";
import { markedStore, unmark } from "./look";

const MAX_LIVE = 40;
/** The cursor leaves something behind every this many pixels. */
const TRAIL_STEP = 110;
const LABEL_MS = 2200;

/** Where a piece goes: across and down in pixels. Leaves and snow fall, fireflies and bubbles rise, sand blows away. */
const paths: Record<EnvironmentName, (angle: number, reach: number) => [number, number]> = {
  forest: (angle, reach) => [Math.cos(angle) * reach, Math.sin(angle) * reach - 60],
  farm: (angle, reach) => [60 + Math.cos(angle) * reach, Math.sin(angle) * reach - 40],
  ocean: (angle, reach) => [Math.cos(angle) * reach * 0.6, -60 - reach],
  desert: (angle, reach) => [90 + reach * 1.6, Math.sin(angle) * 40],
  winter: (angle, reach) => [Math.cos(angle) * reach * 0.8, Math.sin(angle) * reach * 0.6 + 60],
  autumn: (angle, reach) => [Math.cos(angle) * reach, Math.sin(angle) * reach * 0.6 + 90],
};

/** Clicks on these are not meant for the landscape behind them. */
const solid = "a, button, input, textarea, label, dialog, nav, .card-surface, [role=dialog], [role=menu]";

/** The animal at this point. The landscape lies behind the page and gets no events, so its places are compared.
 *  Where several lie over each other it is the one with the ring, or the one whose middle is nearest for its size. */
function animalAt(x: number, y: number, room = 6) {
  let nearest: HTMLElement | null = null;
  let distance = Infinity;
  for (const node of document.querySelectorAll<HTMLElement>(".world [data-animal]")) {
    const box = node.getBoundingClientRect();
    if (x < box.left - room || x > box.right + room || y < box.top - room || y > box.bottom + room) continue;
    if (!box.width || getComputedStyle(node.closest(".creature")!).visibility === "hidden") continue;
    if (node.dataset.marked !== undefined) return node;
    const away = Math.hypot(x - box.left - box.width / 2, y - box.top - box.height / 2) / box.width;
    if (away >= distance) continue;
    nearest = node;
    distance = away;
  }
  return nearest;
}

/** The land answers the visitor: a press throws up leaves, snow or sand, the cursor stirs the air, and animals can be found. */
export default function Sparks() {
  const environment = useEnvironment();
  const layer = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<{ name: AnimalName; x: number; y: number; isNew: boolean } | null>(null);

  useEffect(() => {
    if (!label) return;
    const timer = setTimeout(() => setLabel(null), LABEL_MS);
    return () => clearTimeout(timer);
  }, [label]);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const node = layer.current!;
    const world = document.querySelector<HTMLElement>(".world")!;
    const last = { x: 0, y: 0, free: false };
    const from = { x: -1000, y: 0 };
    let frame = 0;

    const add = (className: string, x: number, y: number, keyframes: Keyframe[], duration: number) => {
      if (calm || node.childElementCount >= MAX_LIVE) return;
      const piece = document.createElement("span");
      piece.className = className;
      piece.style.left = `${x}px`;
      piece.style.top = `${y}px`;
      node.append(piece);
      piece.animate(keyframes, { duration, easing: "cubic-bezier(0.15, 0.7, 0.4, 1)" }).onfinish = () => piece.remove();
    };

    const throwPiece = (x: number, y: number, reach: number) => {
      const [dx, dy] = paths[environment](Math.random() * Math.PI * 2, reach * (0.5 + Math.random()));
      const turn = Math.random() * 360;
      const size = 0.6 + Math.random() * 0.8;
      add(
        "flake",
        x,
        y,
        [
          { transform: `rotate(${turn}deg) scale(${size})`, opacity: 0.95 },
          { transform: `translate(${dx}px, ${dy}px) rotate(${environment === "desert" ? 0 : turn + 260}deg) scale(${size * 0.6})`, opacity: 0 },
        ],
        1100 + Math.random() * 700
      );
    };

    const press = (event: PointerEvent) => {
      const { clientX: x, clientY: y } = event;
      for (let i = 0; i < 10; i++) throwPiece(x, y, 80);
      if (environment === "ocean") {
        for (const size of [1, 1.8]) add("ripple", x, y, [{ transform: "scale(0)", opacity: 0.9 }, { transform: `scale(${size})`, opacity: 0 }], 700 * size);
      }
      if ((event.target as Element).closest?.(solid)) return;
      const touched = animalAt(x, y, event.pointerType === "mouse" ? 6 : 16);
      if (!touched) return;
      const name = touched.dataset.animal as AnimalName;
      if (markedStore.get() === name) unmark();
      setLabel({ name, x: Math.max(90, Math.min(innerWidth - 90, x)), y: Math.max(110, y - 26), isNew: find(name) });
      if (calm) return;
      // It jumps up in surprise. A click does not wait for the end of the jump before.
      touched.animate(
        [
          { transform: "translateY(0) scale(1, 1)" },
          { transform: "translateY(0) scale(1.08, 0.86)", offset: 0.16 },
          { transform: "translateY(-46%) scale(0.96, 1.07) rotate(-5deg)", offset: 0.5 },
          { transform: "translateY(0) scale(1.06, 0.92)", offset: 0.84 },
          { transform: "translateY(0) scale(1, 1)" },
        ],
        { duration: 620, easing: "ease-out", composite: "add" }
      );
    };

    /** Once per frame at most: the near layers shift more than the far ones, and an animal under the cursor shows it can be touched. */
    const follow = () => {
      frame = 0;
      world.style.setProperty("--look", `${last.x / innerWidth - 0.5}`);
      document.documentElement.toggleAttribute("data-on-animal", last.free && !!animalAt(last.x, last.y));
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      Object.assign(last, { x: event.clientX, y: event.clientY, free: !(event.target as Element).closest?.(solid) });
      frame ||= requestAnimationFrame(follow);
      if (Math.hypot(last.x - from.x, last.y - from.y) < TRAIL_STEP) return;
      Object.assign(from, { x: last.x, y: last.y });
      throwPiece(last.x, last.y, 34);
    };

    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
      node.replaceChildren();
    };
  }, [environment]);

  return (
    <>
      <div ref={layer} className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true" />
      <div role="status" className="pointer-events-none fixed inset-0 z-[45]">
        {label && (
          <p key={`${label.name}${label.x}`} className="animal-label" style={{ left: label.x, top: label.y }}>
            <strong className="font-semibold">{animals[label.name].name}</strong>
            <span className="text-ink-muted">{label.isNew ? `${foundStore.get().length} of ${animalNames.length} found` : "Found before"}</span>
          </p>
        )}
      </div>
    </>
  );
}
