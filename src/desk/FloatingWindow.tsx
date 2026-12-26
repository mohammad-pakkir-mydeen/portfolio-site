import { X } from "lucide-react";
import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { closeDesk, openDesk, type DeskWindow } from "./store";

/** A window that can be moved by its title and resized at its corner. On phones it sits at the bottom. */
export default function FloatingWindow({
  name,
  title,
  className,
  children,
}: {
  name: DeskWindow;
  title: string;
  className: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const place = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    if (!ref.current!.contains(before)) ref.current!.focus({ preventScroll: true }); // So that Escape closes it.
    return () => before?.focus?.({ preventScroll: true });
  }, []);

  const drag = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button") || innerWidth < 768 || !ref.current) return;
    const bar = event.currentTarget;
    const box = ref.current.getBoundingClientRect();
    const start = { x: event.clientX - place.current.x, y: event.clientY - place.current.y };
    // Keep the title bar inside the screen, so the window can always be caught again.
    const min = { x: place.current.x - box.left - box.width + 120, y: place.current.y - box.top };
    const max = { x: place.current.x + innerWidth - box.left - 120, y: place.current.y + innerHeight - box.top - 44 };
    const move = (e: globalThis.PointerEvent) => {
      place.current = {
        x: Math.min(max.x, Math.max(min.x, e.clientX - start.x)),
        y: Math.min(max.y, Math.max(min.y, e.clientY - start.y)),
      };
      ref.current!.style.translate = `${place.current.x}px ${place.current.y}px`;
    };
    const stop = () => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", stop);
      bar.removeEventListener("pointercancel", stop);
    };
    bar.setPointerCapture(event.pointerId);
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", stop);
    bar.addEventListener("pointercancel", stop);
  };

  return (
    <div
      ref={ref}
      role="dialog"
      tabIndex={-1}
      aria-label={title}
      onPointerDownCapture={() => openDesk(name)}
      onKeyDown={(event) => {
        if (event.key === "Escape") closeDesk(name);
      }}
      className={`pointer-events-auto fixed flex animate-pop !outline-none flex-col overflow-hidden rounded-card border border-panel-border bg-panel shadow-window max-md:inset-x-2 max-md:bottom-2 max-md:max-h-[70vh] md:resize ${className}`}
    >
      <div
        onPointerDown={drag}
        className="flex shrink-0 touch-none select-none items-center justify-between border-b border-panel-border bg-panel-raised py-2 pl-4 pr-2 md:cursor-grab md:active:cursor-grabbing"
      >
        <span className="font-mono text-xs text-ink-muted">{title}</span>
        <button
          className="rounded-control p-1.5 text-ink-muted hover:bg-accent hover:text-canvas"
          onClick={() => closeDesk(name)}
          aria-label={`Close ${title}`}
        >
          <X size={14} />
        </button>
      </div>
      {children}
    </div>
  );
}
