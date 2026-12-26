import type { ReactNode } from "react";

/** A panel that looks like a program window. */
export default function LabWindow({
  id,
  title,
  file,
  story,
  className = "",
  children,
}: {
  id: string;
  title: string;
  file: string;
  story: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <article id={id} className={`scroll-mt-24 card-surface flex flex-col ${className}`}>
      <div className="relative flex items-center gap-2 border-b border-panel-border px-4 py-3" aria-hidden="true">
        {["bg-accent", "bg-accent-cyan", "bg-ink-faint"].map((color) => (
          <span key={color} className={`h-2.5 w-2.5 rounded-full ${color}`} />
        ))}
        <span className="ml-2 font-mono text-xs text-ink-faint">{file}</span>
      </div>
      <div className="relative flex flex-1 flex-col p-5 md:p-7">
        <h3 className="font-display text-xl text-ink md:text-2xl">{title}</h3>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">{story}</p>
        <div className="mt-6 flex flex-1 flex-col">{children}</div>
      </div>
    </article>
  );
}

export function Stat({ label, value, alarm = false }: { label: string; value: string | number; alarm?: boolean }) {
  return (
    <div className="min-w-0">
      <p className={`font-mono text-xl tabular-nums ${alarm ? "text-alarm" : "text-ink"}`}>{value}</p>
      <p className="text-xs text-ink-faint">{label}</p>
    </div>
  );
}
