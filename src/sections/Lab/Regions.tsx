import { useReducer, useRef } from "react";
import { labs } from "../../content";
import { useFrameLoop } from "../../hooks/useFrameLoop";
import { useInView } from "../../hooks/useInView";
import { createWorld, deliver, inAgreement, setCutOff, write, type World } from "../../lab/regions";
import { noteEvent } from "../../trace/trace";
import LabWindow from "./LabWindow";

const KEEP_MS = 15000;
const regions = [
  { name: "Mumbai", x: 80, y: 44 },
  { name: "Dublin", x: 240, y: 44 },
  { name: "Virginia", x: 160, y: 150 },
];
const colors = ["red", "green", "blue", "amber", "violet", "teal"];

export default function Regions() {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0 });
  const world = useRef<World>(createWorld(3));
  const writes = useRef(0);
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const now = performance.now();
  const w = world.current;
  const agreed = inAgreement(w);

  useFrameLoop(inView, (time) => {
    const before = w.messages.length;
    deliver(w, time);
    // Retention: whichever region notices first deletes the record, and the deletion travels too.
    const expired = w.copies.findIndex((copy) => copy?.value && time - copy.time > KEEP_MS);
    if (expired >= 0) write(w, expired, null, time);
    if (before || expired >= 0 || w.copies.some((copy) => copy?.value)) redraw();
  });

  const writeIn = (region: number) => {
    write(w, region, colors[writes.current++ % colors.length], performance.now());
    redraw();
  };
  const toggle = (region: number) => {
    noteEvent(`${w.cutOff[region] ? "reconnected" : "cut off"} ${regions[region].name}`);
    setCutOff(w, region, !w.cutOff[region], performance.now());
    redraw();
  };

  return (
    <LabWindow id="lab-regions" {...labs.regions}>
      <div ref={ref}>
        <svg viewBox="0 0 320 196" className="w-full rounded-control border border-panel-border bg-canvas" aria-hidden="true">
          {[[0, 1], [1, 2], [2, 0]].map(([a, b]) => {
            const cut = w.cutOff[a] || w.cutOff[b];
            return (
              <line
                key={`${a}${b}`}
                x1={regions[a].x}
                y1={regions[a].y}
                x2={regions[b].x}
                y2={regions[b].y}
                stroke={cut ? "oklch(var(--alarm))" : "oklch(var(--panel-border))"}
                strokeDasharray={cut ? "3 7" : undefined}
                strokeWidth="1.5"
              />
            );
          })}
          {w.messages.map((m) => {
            const t = Math.min(1, Math.max(0, (now - m.sentAt) / (m.arrivesAt - m.sentAt)));
            const [a, b] = [regions[m.from], regions[m.to]];
            return (
              <circle
                key={`${m.from}-${m.to}-${m.sentAt}`}
                cx={a.x + (b.x - a.x) * t}
                cy={a.y + (b.y - a.y) * t}
                r="5"
                fill={m.version.value ? "oklch(var(--good))" : "oklch(var(--ink-faint))"}
              />
            );
          })}
          {regions.map((region, i) => {
            const copy = w.copies[i];
            const left = copy?.value ? Math.max(0, 1 - (now - copy.time) / KEEP_MS) : 0;
            return (
              <g key={region.name} transform={`translate(${region.x} ${region.y})`}>
                <circle r="29" fill="oklch(var(--panel))" stroke="oklch(var(--panel-border))" strokeWidth="2" />
                <circle
                  r="29"
                  fill="none"
                  stroke="oklch(var(--good))"
                  strokeWidth="3"
                  pathLength="1"
                  strokeDasharray={`${left} 1`}
                  transform="rotate(-90)"
                />
                <text textAnchor="middle" y="4" className="fill-ink font-mono text-[11px]">
                  {copy ? copy.value ?? "deleted" : "empty"}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <ul className="mt-4 space-y-2">
        {regions.map((region, i) => (
          <li key={region.name} className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="text-ink-muted">
              {region.name}
              {w.cutOff[i] && <span className="text-alarm"> (cut off)</span>}
            </span>
            <span className="flex gap-2">
              <button className="btn-primary !px-3 !py-1.5 !text-xs" onClick={() => writeIn(i)} aria-label={`Write in ${region.name}`}>
                Write
              </button>
              <button className="btn-secondary !px-3 !py-1.5 !text-xs" onClick={() => toggle(i)} aria-label={`${w.cutOff[i] ? "Reconnect" : "Cut off"} ${region.name}`}>
                {w.cutOff[i] ? "Reconnect" : "Cut off"}
              </button>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-auto pt-4 text-sm text-ink-muted" role="status">
        {agreed
          ? "All regions agree. The ring shows the time until the record must be deleted."
          : "The regions disagree for now. The newest change will win everywhere."}
      </p>
    </LabWindow>
  );
}
