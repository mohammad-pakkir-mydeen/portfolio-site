import { useEffect, useRef } from "react";

/** Calls `step` for every frame while `running`. */
export function useFrameLoop(running: boolean, step: (now: number, seconds: number) => void) {
  const latest = useRef(step);
  latest.current = step;

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function loop(now) {
      latest.current(now, Math.min((now - last) / 1000, 0.1));
      last = now;
      frame = requestAnimationFrame(loop);
    });
    return () => cancelAnimationFrame(frame);
  }, [running]);
}
