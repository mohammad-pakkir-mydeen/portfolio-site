import { memo, useEffect, useReducer, type CSSProperties } from "react";
import { useEnvironment } from "../environment";
import { pageIds, usePage } from "../pages";
import { animalUrl } from "./animals";
import { HEIGHT, WIDTH } from "./draw";
import type { Creature, Move, Thing } from "./land";
import { drawn, loadLand, type DrawnLand } from "./lands";
import { lookStore } from "./look";
import Sparks from "./Sparks";
import Things from "./Things";
import Vehicles from "./Vehicles";
import Vessel from "./Vessel";
import "./world.css";

const moveStyle = (move: Move = { kind: "breathe" }): CSSProperties =>
  ({
    "--seconds": "seconds" in move ? `${move.seconds}s` : undefined,
    "--by": move.kind === "walk" ? move.by : undefined,
    "--delay": move.kind === "cross" ? `${move.delay ?? 0}s` : undefined,
  }) as CSSProperties;

/**
 * An animal is one element with its outline as a mask, so it takes the colour of the land and moves without a repaint.
 * From outside to inside: the place, the way it goes, the jump when it is touched, and the outline.
 */
function Animal({ creature, land }: { creature: Creature; land: DrawnLand }) {
  const { animal, on, x, y = 0, size, left, move, group = [], pages } = creature;
  const place: CSSProperties =
    on === "air" ? { left: `${x}%`, top: `${y}%` } : { left: `calc(${x} * var(--u))`, bottom: `calc(${HEIGHT - land.grounds[on](x) + y - 5} * var(--u))` };
  return (
    <div
      className={`creature ${on === "air" ? "in-air" : ""} ${move?.kind ?? "breathe"}`}
      data-creature={land.creatures.indexOf(creature)}
      data-left={left || undefined}
      data-pages={pages && Array.from({ length: pages[1] - pages[0] + 1 }, (_, i) => pages[0] + i).join(" ")}
      style={{ ...place, ...moveStyle(move), "--size": size } as CSSProperties}
    >
      <div className="creature-way">
        {[[0, 0], ...group].map(([dx, dy], i) => (
          <div key={i} className="creature-jump" data-animal={animal} style={{ "--dx": dx, "--dy": dy, "--i": i } as CSSProperties}>
            <div className="creature-shape" style={{ maskImage: `url("${animalUrl(animal)}")`, WebkitMaskImage: `url("${animalUrl(animal)}")` }} />
          </div>
        ))}
      </div>
    </div>
  );
}

const Layers = memo(function Layers({ land }: { land: DrawnLand }) {
  const on = (layer: number) => ({
    animals: land.creatures.filter((creature) => creature.on === layer),
    things: (land.things ?? []).filter((thing: Thing) => thing.on === layer),
  });
  return (
    <>
      {land.paths.map(({ body, light, glow }, i) => {
        const { animals, things } = on(i);
        return (
          <div key={i} className="land" data-layer={i} style={{ "--layer": i } as CSSProperties}>
            <Things things={things} grounds={land.grounds} behind />
            <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
              <path className="land-body" d={body} />
              {light && <path className="land-light" d={light} />}
              {glow && <path className="land-glow" d={glow} />}
            </svg>
            <Things things={things} grounds={land.grounds} />
            <Vehicles vehicles={(land.vehicles ?? []).filter((vehicle) => vehicle.on === i)} ground={land.grounds[i]} />
            {animals.map((creature, j) => (
              <Animal key={j} creature={creature} land={land} />
            ))}
          </div>
        );
      })}
      <div className="air">
        {land.vessels?.map((boat, i) => <Vessel key={i} boat={boat} />)}
        {land.creatures
          .filter((creature) => creature.on === "air")
          .map((creature, j) => (
            <Animal key={j} creature={creature} land={land} />
          ))}
      </div>
      {land.sea && (
        <div className="sea">
          {[0, 1, 2].map((i) => (
            <svg key={i} viewBox="0 0 3200 300" preserveAspectRatio="none" style={{ "--wave": i } as CSSProperties}>
              <path d={`M0 20${"q50 -22 100 0t100 0".repeat(16)}V300H0Z`} />
            </svg>
          ))}
        </div>
      )}
      {land.frontPath && (
        <div className="land front" data-layer="3">
          <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
            <path className="land-body" d={land.frontPath} />
          </svg>
        </div>
      )}
    </>
  );
});

const PER_LAYER = 8;
const flakes = Array.from({ length: PER_LAYER * 2 }, (_, i) => i);

/** The second half of a layer repeats the first, so the layer can move by half its length and start again. */
function flakePlace(air: number, flake: number) {
  const i = (flake % PER_LAYER) + air * PER_LAYER;
  return {
    "--across": `${(i * 61.8 + 7) % 100}%`,
    "--along": `${(flake < PER_LAYER ? 0 : 50) + (((i * 38.2) % 100) / 100) * 50}%`,
    "--turn": `${(i * 77) % 360}deg`,
    "--size": 0.6 + ((i * 5) % 7) / 7,
  } as CSSProperties;
}

const Weather = memo(function Weather() {
  return (
    <>
      {[0, 1].map((air) => (
        <div key={air} className="weather" style={{ "--air": air } as CSSProperties}>
          {flakes.map((flake) => (
            <span key={flake} className="flake" style={flakePlace(air, flake)} />
          ))}
        </div>
      ))}
    </>
  );
});

/**
 * The place around the site. Every page is a step further: the layers slide past each other, the sun moves,
 * and in the ocean the visitor dives. Only whole layers move, so the browser never repaints the land.
 */
export default function World() {
  const environment = useEnvironment();
  const page = usePage();
  const [, redraw] = useReducer((count: number) => count + 1, 0);
  useEffect(() => {
    let current = true;
    loadLand(environment).then(() => current && redraw(), () => {}); // Without land there is still a sky.
    return () => void (current = false);
  }, [environment]);

  const looking = lookStore.use();
  const index = looking ?? pageIds.indexOf(page);
  const land = drawn[environment];
  return (
    <>
      <div className="world" data-page={index} data-home={index === 0 || undefined} style={{ "--page": index } as CSSProperties} aria-hidden="true">
        <div className="stars" />
        <div className="sun" />
        <div className="water" />
        {land && <Layers key={environment} land={land} />}
        <Weather />
        <div className="veil" />
      </div>
      <Sparks />
    </>
  );
}
