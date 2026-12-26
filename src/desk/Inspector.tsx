import { useEffect, useRef, useState } from "react";
import { useFrameLoop } from "../hooks/useFrameLoop";
import { takeDrawStats } from "../scenes/drawStats";
import FloatingWindow from "./FloatingWindow";

const HISTORY = 48;

/** Everything here is measured in the open page. */
function measure(frames: number, seconds: number) {
  const draw = takeDrawStats();
  const files = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  return {
    fps: Math.round(frames / seconds),
    calls: Math.round(draw.calls / seconds),
    triangles: draw.frames ? Math.round(draw.triangles / draw.frames) : 0,
    kilobytes: Math.round(files.reduce((sum, file) => sum + file.encodedBodySize, 0) / 1000),
    files: files.length,
    nodes: document.getElementsByTagName("*").length,
  };
}

export default function Inspector() {
  const [now, setNow] = useState(() => measure(0, 1));
  const [history, setHistory] = useState<number[]>([]);
  const [outlines, setOutlines] = useState(true);
  const count = useRef({ frames: 0, seconds: 0 });

  useEffect(() => {
    document.documentElement.toggleAttribute("data-inspect", outlines);
    return () => document.documentElement.removeAttribute("data-inspect");
  }, [outlines]);

  useFrameLoop(true, (_, seconds) => {
    const c = count.current;
    c.frames++;
    c.seconds += seconds;
    if (c.seconds < 0.5) return;
    const next = measure(c.frames, c.seconds);
    c.frames = c.seconds = 0;
    setNow(next);
    setHistory((all) => [...all, next.fps].slice(-HISTORY));
  });

  const top = Math.max(60, ...history);
  const rows: [string, string][] = [
    ["Draw calls per second", now.calls.toLocaleString("en")],
    ["Triangles per 3D frame", now.triangles.toLocaleString("en")],
    ["Loaded files", `${now.files} (${(now.kilobytes / 1000).toFixed(2)} MB)`],
    ["Elements on the page", now.nodes.toLocaleString("en")],
  ];

  return (
    <FloatingWindow name="inspector" title="inspector" className="bottom-24 left-6 md:w-[340px]">
      <div className="overflow-y-auto p-4">
        <div className="flex items-end justify-between">
          <p className="font-mono text-3xl tabular-nums text-ink">
            {now.fps} <span className="text-sm text-ink-faint">frames / s</span>
          </p>
        </div>
        <svg viewBox={`0 0 ${HISTORY - 1} 40`} preserveAspectRatio="none" className="mt-3 h-14 w-full" aria-hidden="true">
          <polyline
            points={history.map((fps, i) => `${i},${39 - (fps / top) * 37}`).join(" ")}
            fill="none"
            stroke="oklch(var(--accent))"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <dl className="mt-3 divide-y divide-panel-border text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2">
              <dt className="text-ink-muted">{label}</dt>
              <dd className="font-mono tabular-nums text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <label className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={outlines}
            onChange={(event) => setOutlines(event.target.checked)}
            className="h-4 w-4 accent-[oklch(var(--accent))]"
          />
          Show the parts of the page
        </label>
        <p className="mt-3 text-xs leading-relaxed text-ink-faint">
          Scroll away from the 3D and the draw calls fall to 0: scenes stop when nobody sees them.
        </p>
      </div>
    </FloatingWindow>
  );
}
