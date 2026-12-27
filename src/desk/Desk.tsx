import { PawPrint, ScanSearch, SquareTerminal } from "lucide-react";
import { Suspense, useEffect } from "react";
import { lazyWindow, reopenAfterUpdate, WindowBoundary } from "./load";
import type { Actions } from "./run";
import { animalNames } from "../world/animals";
import { foundStore } from "../world/found";
import { closeDesk, openDesk, useDesk } from "./store";

const Terminal = lazyWindow("terminal", () => import("./Terminal"));
const Inspector = lazyWindow("inspector", () => import("./Inspector"));
const FieldGuide = lazyWindow("guide", () => import("./FieldGuide"));
const CommandMenu = lazyWindow("commands", () => import("./CommandMenu"));

const actions: Actions = { close: () => closeDesk("terminal") };

/** The windows over the page, and the buttons that open them. Their code loads on first use. */
export default function Desk() {
  const open = useDesk();

  useEffect(reopenAfterUpdate, []);
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openDesk("commands");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <div className="desk-buttons fixed bottom-4 right-4 z-40 flex gap-2 md:right-5">
        <FoundButton />
        <DockButton label="Inspect this page" onClick={() => openDesk("inspector")}>
          <ScanSearch size={18} />
        </DockButton>
        <DockButton label="Open the terminal" onClick={() => openDesk("terminal")}>
          <SquareTerminal size={18} />
        </DockButton>
      </div>
      {/* The windows stay under the menu of the site. Only the command menu covers everything. */}
      <div className={`pointer-events-none fixed inset-0 ${open.includes("commands") ? "z-[90]" : "z-[48]"}`}>
        {(["terminal", "inspector", "guide", "commands"] as const).map(
          (name) =>
            open.includes(name) && (
              <div key={name} className="contents [&>*]:z-[--z]" style={{ "--z": open.indexOf(name) + 1 } as React.CSSProperties}>
                <WindowBoundary name={name}>
                  <Suspense fallback={null}>
                    {name === "terminal" && <Terminal actions={actions} />}
                    {name === "inspector" && <Inspector />}
                    {name === "guide" && <FieldGuide />}
                    {name === "commands" && <CommandMenu />}
                  </Suspense>
                </WindowBoundary>
              </div>
            )
        )}
      </div>
    </>
  );
}

function FoundButton() {
  const found = foundStore.use().length;
  const open = useDesk().includes("guide");
  return (
    <DockButton label={`Animals: ${found} of ${animalNames.length} found`} onClick={() => (open ? closeDesk("guide") : openDesk("guide"))}>
      <PawPrint size={18} />
      {found > 0 && <span className="absolute -right-1 -top-1.5 rounded-full bg-accent px-1.5 text-[10px] font-semibold leading-4 text-canvas">{found}</span>}
    </DockButton>
  );
}

function DockButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className="relative rounded-control border border-panel-border bg-panel p-3 text-ink-muted shadow-card transition-colors hover:border-accent hover:text-accent"
    >
      {children}
    </button>
  );
}
