import { useLayoutEffect, useRef } from "react";
import { HEIGHT, n } from "./draw";
import { standOn, type Vehicle as Route } from "./land";

/** All look to the right and stand on the lower edge. Windows are holes, lit where someone travels at night. */
const jeep = (
  <svg viewBox="0 0 130 88">
    <path d="M18 2H46V8H84V12H92L108 38H120Q127 39 127 47V68H7V56H1V30H7V38H10V12H14V8H18Z" />
    <path className="lamp" d="M20 19V36H46V19ZM52 19V36H96L86 19Z" />
    <path className="lamp" d="M119 46H127V53H119Z" />
    <Wheels at={[33, 101]} r={16} height={88} />
  </svg>
);
const camper = (
  <svg viewBox="0 0 140 88">
    <path d="M30 0H92V7H108Q122 8 128 32L134 46V70H6V22Q6 8 20 7H30Z" />
    <path className="lamp" d="M16 18V36H42V18ZM48 18V36H74V18ZM80 18V36H98V18ZM104 18V36H122Q118 20 111 18Z" />
    <path className="shade" d="M6 44H134V49H6Z" />
    <Wheels at={[34, 106]} r={14} height={88} />
  </svg>
);
const pickup = (
  <svg viewBox="0 0 136 88">
    <path d="M4 42H8A20 20 0 0 1 46 26 14 14 0 0 1 60 42H62V14H90Q95 14 98 20L108 40H124Q132 41 132 50V70H4Z" />
    <path className="lamp" d="M69 21V38H99L90 21Z" />
    <Wheels at={[32, 106]} r={15} height={88} />
  </svg>
);
const snowmobile = (
  <svg viewBox="0 0 130 88">
    <path d="M18 60 12 46H58L74 34 100 48 108 64H18ZM74 38 64 18 69 16 84 38ZM12 66H70Q80 66 80 76T70 87H12Q2 87 2 76T12 66ZM96 62 108 80H124Q127 76 125 70L129 69Q133 86 122 86H80V80H100L90 64Z" />
    <path d="M46 2a9 9 0 1 1-.1 0ZM34 48 38 24Q46 16 54 24L70 34 67 39 52 33 54 48Z" />
    <path className="lamp" d="M98 50 106 58H96Z" />
  </svg>
);
const engine = (
  <svg viewBox="0 0 130 88">
    <path d="M6 14H50V20H46V36H88V16H84V10H104V16H100V36H112Q120 36 120 46V66H128L130 76H4V66H8V20H6ZM62 36V28Q70 20 78 28V36Z" />
    <path className="lamp" d="M16 24V42H38V24Z" />
    <Wheels at={[24, 58, 92]} r={13} height={88} />
  </svg>
);
const wagon = (
  <svg viewBox="0 0 130 88">
    <path d="M2 22Q4 12 14 12H116Q126 12 128 22V66H134V72H-4V66H2Z" />
    <path className="lamp" d="M12 26V44H30V26ZM36 26V44H54V26ZM60 26V44H78V26ZM84 26V44H102V26ZM108 26V44H120V26Z" />
    <Wheels at={[28, 102]} r={11} height={88} />
  </svg>
);

function Wheels({ at, r, height }: { at: number[]; r: number; height: number }) {
  return (
    <>
      {at.map((x) => (
        <g key={x}>
          <circle className="arch" cx={x} cy={height - r} r={r + 3} />
          <circle cx={x} cy={height - r} r={r} />
          <circle className="hub" cx={x} cy={height - r} r={r * 0.4} />
        </g>
      ))}
    </>
  );
}

const cars: Record<Route["kind"], JSX.Element[]> = {
  jeep: [jeep],
  camper: [camper],
  pickup: [pickup],
  snowmobile: [snowmobile],
  train: [engine, wagon, wagon, wagon],
};

const STEP = 50;

/** One car. The way over the hills is a list of places, so the browser can move it without any code running. */
function Car({ route, ground, behind, children }: { route: Route; ground: (x: number) => number; behind: number; children: JSX.Element }) {
  const { kind, from, to, size, seconds, delay = 0 } = route;
  const ref = useRef<HTMLDivElement>(null);
  const back = kind !== "train"; // A train goes on, everything else turns around.

  const placeAt = (x: number, turned = false) => {
    const { y, lean } = standOn(ground, x, size);
    return `translate(calc(${n(x)} * var(--u)), calc(${n(y - HEIGHT + 2)} * var(--u))) rotate(${n(lean)}deg) scaleX(${turned ? -1 : 1})`;
  };

  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const count = Math.ceil((to - from) / STEP);
    const way = Array.from({ length: count + 1 }, (_, i) => from + ((to - from) * i) / count - behind);
    const there = way.map((x, i) => ({ transform: placeAt(x), offset: (i / count) * (back ? 0.485 : 1) }));
    const home = back ? way.map((x, i) => ({ transform: placeAt(x, true), offset: 1 - (i / count) * 0.485 })).reverse() : [];
    const animation = ref.current!.animate([...there, ...home], { duration: seconds * 1000, delay: delay * 1000, iterations: Infinity });
    return () => animation.cancel();
  }, [route, ground, behind]);

  return (
    <div ref={ref} className={`vehicle ${kind}`} style={{ width: `calc(${size} * var(--u))`, transform: placeAt((back ? from + 120 : 900) - behind) }}>
      {behind === 0 && [0, 1, 2].map((i) => <i key={i} className="puff" />)}
      {children}
    </div>
  );
}

export default function Vehicles({ vehicles, ground }: { vehicles: Route[]; ground: (x: number) => number }) {
  return vehicles.flatMap((route) =>
    cars[route.kind].map((car, i) => (
      <Car key={`${route.kind}${route.from}-${i}`} route={route} ground={ground} behind={i * route.size * 1.06}>
        {car}
      </Car>
    ))
  );
}
