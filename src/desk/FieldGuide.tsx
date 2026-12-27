import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import EnvironmentIcon from "../components/EnvironmentIcon";
import { changeEnvironment, environments, useEnvironment } from "../environment";
import { pageIds, pageStore } from "../pages";
import { animals, animalNames, animalUrl } from "../world/animals";
import { foundStore } from "../world/found";
import { lookStore, markedStore, showAnimal, startLooking, stopLooking, unmark, walk } from "../world/look";
import FloatingWindow from "./FloatingWindow";
import { closeDesk } from "./store";

/**
 * The animals of the environment the visitor is in. While it is open the page steps aside, so every animal can be reached.
 * The ones that are not found yet stay a shadow without a name. A click on a picture leads to the animal.
 */
export default function FieldGuide() {
  const found = foundStore.use();
  const here = useEnvironment();
  const place = lookStore.use() ?? 0;
  const page = pageStore.use().id;
  const opened = useRef(page);
  const marked = markedStore.use();
  const [small, setSmall] = useState(false);
  const done = found.length === animalNames.length;

  useEffect(() => {
    startLooking();
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.target as Element).closest?.("input, textarea, dialog, [role=menu]")) return;
      if (event.key === "Escape") closeDesk("guide"); // Also after a click on the land.
      if (event.key === "ArrowRight") walk(1);
      if (event.key === "ArrowLeft") walk(-1);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      stopLooking();
    };
  }, []);

  // Someone who opens a page wants to read it.
  useEffect(() => {
    if (page !== opened.current) closeDesk("guide");
  }, [page]);

  // On a phone the guide makes room while an animal is waiting, and comes back when its name was read.
  useEffect(() => {
    if (marked) return setSmall(innerWidth < 768);
    const timer = setTimeout(() => setSmall(false), 1600);
    return () => clearTimeout(timer);
  }, [marked]);

  if (small) {
    return (
      <div className="pointer-events-auto fixed inset-x-4 bottom-3 flex min-h-[56px] items-center justify-between gap-3 rounded-card border border-panel-border bg-panel py-1.5 pl-4 pr-2 text-sm text-ink shadow-window">
        {marked ? "Tap the animal with the ring" : `${found.length} of ${animalNames.length} animals found`}
        <button
          className="rounded-control bg-accent px-3 py-2 text-xs font-semibold text-canvas"
          onClick={() => {
            unmark();
            setSmall(false);
          }}
        >
          Field guide
        </button>
      </div>
    );
  }

  const arrow = "rounded-control border border-panel-border p-2 text-ink hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-30";
  return (
    <FloatingWindow
      name="guide"
      title="field guide"
      className="right-6 top-24 max-md:!bottom-auto max-md:!top-[5.5rem] max-md:!max-h-[46vh] md:max-h-[calc(100vh-12rem)] md:w-[360px]"
    >
      <div className="overflow-y-auto overscroll-contain p-3 md:p-4">
        <p className="font-display text-xl text-ink">
          {found.length} of {animalNames.length} animals found
        </p>
        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
          {done ? "You found them all. You look at details, and I like that." : "Click an animal in the land to add it. Can't see it? Pick its picture here and I show you."}
        </p>

        <div role="group" aria-label="Environment" className="mt-3 grid grid-cols-6 gap-1">
          {environments.map(({ id, label }) => {
            const all = animalNames.filter((name) => animals[name].home === id);
            const count = all.filter((name) => found.includes(name)).length;
            return (
              <button
                key={id}
                aria-pressed={id === here}
                aria-label={`${label}: ${count} of ${all.length} found`}
                title={label}
                onClick={() => void changeEnvironment(id)}
                className={`flex flex-col items-center gap-1 rounded-control border py-1.5 text-[11px] tabular-nums ${
                  id === here ? "border-accent bg-panel-raised text-ink" : "border-panel-border text-ink-muted hover:border-accent"
                }`}
              >
                <EnvironmentIcon environment={id} size={15} />
                {count}/{all.length}
              </button>
            );
          })}
        </div>

        <ul className="mt-3 grid grid-cols-4 gap-1.5">
          {animalNames
            .filter((name) => animals[name].home === here)
            .map((name, i) => {
              const seen = found.includes(name);
              const url = `url("${animalUrl(name)}")`;
              return (
                <li key={name}>
                  <button
                    onClick={() => void showAnimal(name)}
                    aria-label={seen ? `${animals[name].name}, found. Show it` : `Animal ${i + 1}, not found yet. Show me where it is`}
                    className={`relative h-full w-full rounded-control border p-1.5 text-center transition-colors hover:border-accent ${
                      seen ? "border-accent/60 bg-panel-raised" : "border-panel-border"
                    }`}
                  >
                    <span
                      className={`mx-auto block h-9 w-full ${seen ? "bg-accent" : "bg-ink-faint/60"}`}
                      style={{ mask: `${url} center / contain no-repeat`, WebkitMask: `${url} center / contain no-repeat` }}
                    />
                    <span className="mt-1 block text-[11px] leading-tight text-ink-muted">{seen ? animals[name].name : "Show me"}</span>
                    {seen && <Check size={11} className="absolute right-1 top-1 text-accent" />}
                  </button>
                </li>
              );
            })}
        </ul>

        <div className="mt-3 flex items-center justify-between">
          <button className={arrow} disabled={place === 0} onClick={() => walk(-1)} aria-label="Walk back">
            <ArrowLeft size={14} />
          </button>
          <span className="text-xs tabular-nums text-ink-muted">
            {here === "ocean" ? "Depth" : "Place"} {place + 1} of {pageIds.length}
          </span>
          <button className={arrow} disabled={place === pageIds.length - 1} onClick={() => walk(1)} aria-label="Walk on">
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </FloatingWindow>
  );
}
