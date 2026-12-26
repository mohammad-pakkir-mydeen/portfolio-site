import { useEffect, useState } from "react";
import { useInView } from "../../hooks/useInView";
import { visit } from "../../trace/trace";

const duration = (ms: number) => {
  const seconds = Math.round(ms / 1000);
  return seconds < 60 ? `${(ms / 1000).toFixed(1)} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`;
};

/** The visitor's own visit, drawn the way engineers look at a slow request. */
export default function VisitTrace() {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0 });
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => {
    if (!inView) return;
    const update = () => setNow(performance.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [inView]);

  const spans = visit.allSpans(now);
  const total = Math.max(now, 1);
  const rows = [...new Set(spans.map((span) => span.section))].map((section) => {
    const own = spans.filter((span) => span.section === section);
    return { section, own, time: own.reduce((sum, span) => sum + span.end - span.start, 0) };
  });
  const position = (from: number, to: number) => ({
    left: `${(from / total) * 100}%`,
    width: `max(3px, ${((to - from) / total) * 100}%)`,
  });

  return (
    <div ref={ref} className="card-surface mb-8 p-5 md:p-8">
      <div className="relative flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 font-mono text-xs text-ink-faint">
        <span className="text-base text-ink md:text-lg">
          GET /mohammad <span className="text-good">200 OK</span>
        </span>
        <span>trace {visit.id}</span>
      </div>
      <h3 className="relative mt-5 font-display text-2xl text-ink md:text-3xl">
        This was your visit, as a trace.
      </h3>
      <p className="relative mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
        This is how I look at a slow system, drawn from your own visit of {duration(now)}. It exists only in this tab. Nothing
        is stored or sent.
      </p>
      <ul className="relative mt-6 space-y-1.5">
        {rows.map(({ section, own, time }) => (
          <li key={section} className="grid grid-cols-[92px_1fr_64px] items-center gap-3 font-mono text-xs md:grid-cols-[120px_1fr_84px]">
            <span className="truncate text-ink-muted">{section}</span>
            <span className="relative h-4 rounded-[3px] bg-panel-raised" aria-hidden="true">
              {own.map((span) => (
                <span
                  key={span.start}
                  className="absolute inset-y-0 rounded-[3px] bg-accent"
                  style={position(span.start, span.end)}
                />
              ))}
            </span>
            <span className="text-right tabular-nums text-ink">{duration(time)}</span>
          </li>
        ))}
      </ul>
      {visit.events.length > 0 && (
        <ol className="relative mt-6 flex flex-wrap gap-2" aria-label="What you did">
          {visit.events.slice(-8).map((event) => (
            <li key={event.at} className="tag-chip font-mono">
              <span className="whitespace-nowrap text-accent-cyan">+{duration(event.at)}</span> {event.text}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
