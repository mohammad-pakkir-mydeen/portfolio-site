import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { JobProject } from "../../content";
import { experienceSymbolMap } from "./symbols";
import CountUp from "../../components/CountUp";
import Reveal from "../../components/Reveal";

export default function ExperienceCard({
  project,
  label,
  index,
  wide,
  active,
  onHover,
}: {
  project: JobProject;
  label: string;
  index: number;
  /** Take the full row. */
  wide: boolean;
  active: boolean;
  onHover: (id: string | null) => void;
}) {
  const [open, setOpen] = useState(index === 0);

  return (
    <Reveal delay={index * 0.1} className={wide ? "lg:col-span-2" : undefined}>
      <div
        onMouseEnter={() => onHover(project.id)}
        onMouseLeave={() => onHover(null)}
        className={`card-surface transition-shadow duration-300 ${active ? "shadow-glow" : ""}`}
      >
        <button
          className="flex w-full items-start justify-between gap-4 p-6 text-left md:p-8"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-indigo/30 bg-accent-indigo/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent-indigo">
                {label}
              </span>
              {project.highlight && (
                <span className="inline-flex items-center gap-1 rounded-full border border-accent-cyan/40 bg-accent-cyan/10 px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-accent-cyan">
                  ★ {project.highlight}
                </span>
              )}
            </div>
            <h3 className="font-display text-xl font-semibold text-ink md:text-2xl">
              {project.title}
            </h3>
            <p className="mt-1 font-mono text-xs text-accent-indigo/80">{project.subtitle}</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted md:text-base">
              {project.summary}
            </p>
          </div>
          <span
            className={`mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-panel-border text-ink transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          >
            <ChevronDown size={16} />
          </span>
        </button>

        {project.metrics && (
          <div className="flex flex-wrap gap-3 px-6 pb-6 md:px-8">
            {project.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-card border border-panel-border bg-panel-raised/70 px-4 py-2.5"
              >
                <div className="font-display text-lg font-semibold text-accent-indigo">
                  <CountUp value={m.value} />
                </div>
                <div className="text-[11px] uppercase tracking-wide text-ink-faint">
                  {m.label}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="unfold" data-open={open || undefined} {...(open ? {} : { inert: "" })}>
            <div className="overflow-hidden">
              <div className="border-t border-panel-border px-6 py-6 md:px-8">
                <div className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-accent-indigo">
                  {project.flow.map((step, i) => (
                    <span key={step} className="flex items-center gap-2">
                      {step}
                      {i < project.flow.length - 1 && <ArrowRight size={13} />}
                    </span>
                  ))}
                </div>
                <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                  {project.points.map((point) => (
                    <li key={point} className="flex gap-2.5 text-sm leading-relaxed text-ink-muted">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent-indigo" />
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="mt-7 flex flex-wrap gap-2.5">
                  {project.symbols.map((key) => {
                    const symbol = experienceSymbolMap[key];
                    const Icon = symbol.icon;
                    return (
                      <span
                        key={key}
                        className="group flex items-center gap-1.5 rounded-full border border-panel-border bg-panel/60 px-3 py-1.5 text-xs text-ink-muted transition-all duration-300 hover:border-accent-indigo/50 hover:text-ink"
                      >
                        <Icon
                          size={14}
                          className="text-accent-indigo transition-transform duration-300 group-hover:scale-110"
                        />
                        {symbol.label}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>
        </div>
      </div>
    </Reveal>
  );
}
