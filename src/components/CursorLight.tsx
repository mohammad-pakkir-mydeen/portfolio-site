import { useEffect, useRef } from "react";

const MAX_TILT = 5;

/** The light behind the cursor, and the light and tilt of cards. No React updates, so it stays cheap. */
export default function CursorLight() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    let last: PointerEvent;
    let tilted: HTMLElement | null = null;

    const draw = () => {
      frame = 0;
      if (ref.current) {
        ref.current.style.transform = `translate3d(${last.clientX}px, ${last.clientY}px, 0)`;
        ref.current.style.opacity = "1";
      }
      const card = (last.target as Element | null)?.closest?.<HTMLElement>(".card-surface") ?? null;
      if (tilted && tilted !== card) {
        tilted.style.removeProperty("--tilt-x");
        tilted.style.removeProperty("--tilt-y");
      }
      tilted = card;
      if (!card) return;
      const box = card.getBoundingClientRect();
      const x = (last.clientX - box.left) / box.width;
      const y = (last.clientY - box.top) / box.height;
      card.style.setProperty("--mx", `${x * 100}%`);
      card.style.setProperty("--my", `${y * 100}%`);
      card.style.setProperty("--tilt-x", `${(0.5 - y) * MAX_TILT}deg`);
      card.style.setProperty("--tilt-y", `${(x - 0.5) * MAX_TILT}deg`);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      last = event;
      frame ||= requestAnimationFrame(draw);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        ref={ref}
        className="absolute -left-[450px] -top-[450px] h-[900px] w-[900px] opacity-0"
        style={{ background: "radial-gradient(closest-side, oklch(var(--accent) / 0.1), transparent 80%)" }}
      />
    </div>
  );
}
