import type { CSSProperties } from "react";
import type { Vessel as Boat } from "./land";

/** All look to the right. The light in front of them is a shape of its own, so it can be soft. */
const drawings: Record<Boat["kind"], JSX.Element> = {
  boat: (
    <svg viewBox="0 0 240 100">
      <path d="M14 63C14 46 42 39 72 39H100L107 19H122V5H137V10H128V19H146Q151 19 153 24L159 39H178C212 39 234 51 234 63S212 87 176 87H72C42 87 14 80 14 63ZM30 56 10 36H28L52 48ZM30 70 10 90H28L52 78Z" />
      <path className="vessel-shade" d="M16 68Q60 74 125 74T233 67Q224 87 176 87H72Q22 87 16 68Z" />
      {[82, 108, 134, 160, 186].map((x) => (
        <circle key={x} className="vessel-lamp" cx={x} cy="57" r="6.5" />
      ))}
      <path className="vessel-screw" d="M6 46q7 8 0 17q-7 9 0 17q8-8 1-17q7-9-1-17Z" />
    </svg>
  ),
  diver: (
    <svg viewBox="0 0 130 100">
      <path d="M16 50C16 30 34 20 54 20V11H76V20H80A31 31 0 0 1 80 82H54C34 82 16 70 16 50ZM22 46 6 30V72L22 56ZM42 80 36 91H28V96H104V91H92L88 80H82L85 91H46L50 80ZM98 74 116 80 124 73 126 77 117 86 96 80Z" fillRule="nonzero" />
      <circle className="vessel-lamp" cx="83" cy="50" r="20" />
      <path className="vessel-glare" d="M71 47A13 13 0 0 1 83 36" />
      <circle className="vessel-lamp" cx="42" cy="48" r="7" />
    </svg>
  ),
  // Four funnels, like the Titanic.
  liner: (
    <svg viewBox="0 0 620 170">
      <path d="M52 100V20H56V100ZM548 96V26H552V96Z" />
      <path className="vessel-rope" d="M54 22 6 100M54 22 170 62M550 28 612 94M550 28 440 62" />
      <path className="vessel-funnel" d="M160 76 152 26H180L188 76ZM240 76 232 26H260L268 76ZM320 76 312 26H340L348 76ZM400 76 392 26H420L428 76Z" />
      <path d="M152 26 149 10H177L180 26ZM232 26 229 10H257L260 26ZM312 26 309 10H337L340 26ZM392 26 389 10H417L420 26Z" />
      <path className="vessel-deck" d="M92 106V86H118V72H486V86H512V106Z" />
      <path d="M4 104H598L618 94L600 150H42Q12 142 4 104Z" />
      <path className="vessel-lights" d="M126 80H480M100 96H506" />
      <path className="vessel-lights" d="M30 118H586M44 131H584" />
    </svg>
  ),
};

export default function Vessel({ boat: { kind, y, up, size, left, seconds, delay, pages } }: { boat: Boat }) {
  const place: CSSProperties = up === undefined ? { top: `${y}%` } : { bottom: `calc(${up} * var(--u))` };
  return (
    <div
      className={`creature cross vessel ${kind}`}
      data-left={left || undefined}
      data-pages={Array.from({ length: pages[1] - pages[0] + 1 }, (_, i) => pages[0] + i).join(" ")}
      style={{ left: 0, ...place, "--size": size, "--seconds": `${seconds}s`, "--delay": `${delay}s` } as CSSProperties}
    >
      <div className="creature-way">
        <div className="vessel-body">
          {kind !== "liner" && up === undefined && <i className="vessel-beam" />}
          {kind === "liner" && [0, 1, 2].map((i) => <i key={i} className="vessel-smoke" />)}
          {drawings[kind]}
        </div>
      </div>
    </div>
  );
}
