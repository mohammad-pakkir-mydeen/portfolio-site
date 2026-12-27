import { ArrowRight, FileText, Github, Mountain, PawPrint, ScanSearch, SquareTerminal, SunMoon, type LucideIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { changeEnvironment, environments } from "../environment";
import { nav, profile } from "../content";
import { views } from "../components/ViewSwitch";
import { changeView, goTo } from "../pages";
import { changeTheme, themes } from "../theme";
import { resumeUrl } from "./run";
import { closeDesk, openDesk } from "./store";

interface Command {
  label: string;
  group: string;
  icon: LucideIcon;
  run: () => void;
}

export default function CommandMenu() {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  // The browser's own dialog keeps the focus inside and closes on Escape.
  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  const all = useMemo<Command[]>(
    () => [
      ...nav.map((item) => ({ label: item.label, group: "Go to", icon: ArrowRight, run: () => goTo(item.id) })),
      { label: "Open the terminal", group: "Look inside", icon: SquareTerminal, run: () => openDesk("terminal") },
      { label: "Animals you found", group: "Look inside", icon: PawPrint, run: () => openDesk("guide") },
      { label: "Inspect this page", group: "Look inside", icon: ScanSearch, run: () => openDesk("inspector") },
      ...views.map(({ id, label, icon }) => ({ label, group: "Read as", icon, run: () => void changeView(id) })),
      ...environments.map((environment) => ({ label: environment.label, group: "Environment", icon: Mountain, run: () => void changeEnvironment(environment.id) })),
      ...themes.map((theme) => ({ label: `${theme.label} light`, group: "Light", icon: SunMoon, run: () => changeTheme(theme.id) })),
      { label: "Resume", group: "Open", icon: FileText, run: () => window.open(resumeUrl, "_blank", "noopener") },
      { label: "GitHub", group: "Open", icon: Github, run: () => window.open(profile.links.github, "_blank", "noopener") },
    ],
    []
  );
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = all.filter((c) => words.every((word) => `${c.group} ${c.label}`.toLowerCase().includes(word)));
  const current = Math.min(index, found.length - 1);

  const choose = (command?: Command) => {
    if (!command) return;
    closeDesk("commands");
    command.run();
  };

  return (
    <dialog
      ref={dialog}
      aria-label="Command menu"
      onClose={() => closeDesk("commands")}
      onClick={(event) => event.target === dialog.current && closeDesk("commands")}
      className="pointer-events-auto mx-auto mt-[14vh] w-[min(560px,calc(100vw-24px))] animate-pop overflow-hidden rounded-card border border-panel-border bg-panel p-0 text-ink shadow-window backdrop:bg-canvas/70"
    >
      <input
        autoFocus
        value={query}
        role="combobox"
        aria-expanded="true"
        aria-controls="command-list"
        aria-activedescendant={found.length ? `command-${current}` : undefined}
        aria-label="Search commands"
        placeholder="Where to?"
        onChange={(event) => {
          setQuery(event.target.value);
          setIndex(0);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setIndex((current + step + found.length) % Math.max(found.length, 1));
          }
          if (event.key === "Enter") {
            event.preventDefault();
            choose(found[current]);
          }
        }}
        className="w-full border-b border-panel-border bg-transparent px-5 py-4 text-lg !outline-none placeholder:text-ink-faint"
      />
      <ul id="command-list" role="listbox" className="max-h-[46vh] overflow-y-auto p-2">
        {found.map((command, i) => {
          const Icon = command.icon;
          return (
            <li
              key={command.group + command.label}
              id={`command-${i}`}
              role="option"
              aria-selected={i === current}
              ref={(node) => {
                if (i === current) node?.scrollIntoView({ block: "nearest" });
              }}
              onPointerMove={() => setIndex(i)}
              onClick={() => choose(command)}
              className={`flex cursor-pointer items-center gap-3 rounded-control px-3 py-2.5 text-sm ${
                i === current ? "bg-accent text-canvas" : "text-ink"
              }`}
            >
              <Icon size={16} />
              <span className="flex-1">{command.label}</span>
              <span className={`text-xs ${i === current ? "text-canvas" : "text-ink-faint"}`}>{command.group}</span>
            </li>
          );
        })}
        {!found.length && <li className="px-3 py-6 text-center text-sm text-ink-muted">Nothing found. Try "lab" or "ocean".</li>}
      </ul>
    </dialog>
  );
}
