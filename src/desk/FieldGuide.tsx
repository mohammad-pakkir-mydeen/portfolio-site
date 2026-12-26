import { Check } from "lucide-react";
import { changeEnvironment, environments, useEnvironment } from "../environment";
import { animals, animalNames, animalUrl } from "../world/animals";
import { foundStore } from "../world/found";
import FloatingWindow from "./FloatingWindow";

/** All animals of all environments. The ones that are not found yet stay a shadow without a name. */
export default function FieldGuide() {
  const found = foundStore.use();
  const here = useEnvironment();
  const done = found.length === animalNames.length;
  return (
    <FloatingWindow name="guide" title="field guide" className="bottom-24 right-6 md:h-[520px] md:w-[420px]">
      <div className="overflow-y-auto overscroll-contain p-4">
        <p className="font-display text-2xl text-ink">
          {found.length} of {animalNames.length} animals found
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          {done ? "You found them all. You look at details, and I like that." : "Click or tap an animal in the landscape to add it. Some only show up on a later page, and in the ocean some live deeper."}
        </p>
        {environments.map((environment) => (
          <section key={environment.id} className="mt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm text-ink">{environment.label}</h3>
              {environment.id === here ? (
                <span className="text-xs text-ink-faint">You are here</span>
              ) : (
                <button className="text-xs text-accent underline underline-offset-4" onClick={() => void changeEnvironment(environment.id)}>
                  Go there
                </button>
              )}
            </div>
            <ul className="mt-2 grid grid-cols-4 gap-2">
              {animalNames
                .filter((name) => animals[name].home === environment.id)
                .map((name) => {
                  const seen = found.includes(name);
                  const url = `url("${animalUrl(name)}")`;
                  return (
                    <li key={name} className={`relative rounded-control border p-2 text-center ${seen ? "border-accent/60 bg-panel-raised" : "border-panel-border"}`}>
                      <span
                        className={`mx-auto block h-10 w-full ${seen ? "bg-accent" : "bg-ink-faint/35"}`}
                        style={{ mask: `${url} center / contain no-repeat`, WebkitMask: `${url} center / contain no-repeat` }}
                      />
                      <span className="mt-1.5 block text-[11px] leading-tight text-ink-muted">{seen ? animals[name].name : "Not found"}</span>
                      {seen && <Check size={11} className="absolute right-1 top-1 text-accent" />}
                    </li>
                  );
                })}
            </ul>
          </section>
        ))}
      </div>
    </FloatingWindow>
  );
}
