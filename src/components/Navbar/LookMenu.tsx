import { ChevronDown, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { changeEnvironment, environments, useEnvironment } from "../../environment";
import { changeTheme, themes, useTheme, type Origin } from "../../theme";
import Postcard from "../../world/Postcard";
import EnvironmentIcon from "../EnvironmentIcon";

/** The environment is the main choice, as pictures. Evening or day is a small row below them. */
export default function LookMenu() {
  const environment = useEnvironment();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus({ preventScroll: true });
  };

  /** Where the new look starts to spread. */
  const origin = (): Origin => {
    const box = button.current!.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return;
    if (event.key === "Escape") close();
    if (event.key === "Tab") setOpen(false);
    const step = { ArrowDown: 3, ArrowRight: 1, ArrowUp: -3, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const options = [...root.current!.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    options[(options.indexOf(document.activeElement as HTMLElement) + step + options.length) % options.length].focus();
  };

  const current = environments.find((item) => item.id === environment)!;

  return (
    <div ref={root} className="sm:relative" onKeyDown={onKeyDown}>
      <button
        ref={button}
        onClick={() => setOpen(!open)}
        aria-label={`Environment: ${current.label}. Change it`}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-control bg-accent px-3 py-2 text-xs font-semibold text-canvas transition-colors hover:bg-accent-cyan"
      >
        <EnvironmentIcon environment={environment} size={16} />
        <span className="max-[420px]:sr-only">{current.label}</span>
        <ChevronDown size={13} className="max-[420px]:hidden" />
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Look of the site"
          className="absolute right-6 top-full mt-3 w-[min(23rem,calc(100vw-3rem))] animate-pop rounded-card border border-panel-border bg-panel p-3 shadow-window sm:right-0"
        >
          <div role="group" aria-label="Environment" className="grid grid-cols-3 gap-2">
            {environments.map((item) => (
              <button
                key={item.id}
                role="menuitemradio"
                aria-checked={item.id === environment}
                onClick={() => {
                  close();
                  void changeEnvironment(item.id, origin());
                }}
                className="postcard-button"
              >
                <Postcard environment={item.id} />
                <span className="block pt-1.5 text-center text-xs text-ink">{item.label}</span>
              </button>
            ))}
          </div>
          <div role="group" aria-label="Light" className="mt-3 grid grid-cols-2 gap-1 border-t border-panel-border pt-3">
            {themes.map((item) => {
              const Icon = item.id === "day" ? Sun : Moon;
              return (
                <button
                  key={item.id}
                  role="menuitemradio"
                  aria-checked={item.id === theme}
                  onClick={() => {
                    close();
                    changeTheme(item.id, origin());
                  }}
                  className={`flex items-center justify-center gap-2 rounded-control py-2 text-xs hover:bg-panel-raised ${
                    item.id === theme ? "bg-panel-raised text-ink" : "text-ink-faint"
                  }`}
                >
                  <Icon size={13} />
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
