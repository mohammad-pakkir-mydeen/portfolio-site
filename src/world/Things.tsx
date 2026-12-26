import type { CSSProperties } from "react";
import { HEIGHT } from "./draw";
import type { Thing } from "./land";

const drawings: Record<Thing["kind"], JSX.Element | null> = {
  sails: (
    <svg viewBox="-100 -100 200 200">
      {[0, 90, 180, 270].map((turn) => (
        <path key={turn} d="M-2 0H2V-94H-2ZM2 -18H19V-92H2ZM6 -24V-52H15V-24ZM6 -58V-86H15V-58Z" fillRule="evenodd" transform={`rotate(${turn})`} />
      ))}
      <circle r="7" />
    </svg>
  ),
  tractor: (
    <svg viewBox="0 0 120 84">
      <path d="M8 34h34V6h34v4H72l6 26h30q6 0 6 8v14H8ZM48 11v23h22l-5-23ZM96 36V16h5v20Z" fillRule="evenodd" />
      <path d="M34 34a24 24 0 1 0 .1 0ZM34 50a8 8 0 1 1-.1 0ZM98 52a15 15 0 1 0 .1 0ZM98 62a5 5 0 1 1-.1 0Z" fillRule="evenodd" />
    </svg>
  ),
  beam: null,
  smoke: (
    <>
      <i />
      <i />
      <i />
    </>
  ),
};

/** The beam of the lighthouse shines behind the tower, everything else is in front of its layer. */
export default function Things({ things, grounds, behind = false }: { things: Thing[]; grounds: ((x: number) => number)[]; behind?: boolean }) {
  return things
    .filter((thing) => (thing.kind === "beam") === behind)
    .map(({ kind, on, x, up, size }) => (
      <div
        key={kind + x}
        className={`thing ${kind}`}
        style={{ left: `calc(${x} * var(--u))`, bottom: `calc(${HEIGHT - grounds[on](x) + up - 2} * var(--u))`, "--size": size } as CSSProperties}
      >
        {drawings[kind]}
      </div>
    ));
}
