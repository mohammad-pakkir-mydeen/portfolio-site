import { useRef, useState } from "react";
import { labs } from "../../content";
import { useFrameLoop } from "../../hooks/useFrameLoop";
import { useInView } from "../../hooks/useInView";
import { runJob, type Attempt } from "../../lab/retry";
import { noteEvent } from "../../trace/trace";
import LabWindow, { Stat } from "./LabWindow";

const JOBS = 6;
const VIEW_MS = 6000;

export default function Retry() {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0 });
  const [safe, setSafe] = useState(false);
  const [hang, setHang] = useState(50);
  const [jobs, setJobs] = useState<Attempt[][]>([]);
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);

  const running = jobs.length > 0 && elapsed < VIEW_MS;
  useFrameLoop(inView && running, (_, seconds) => {
    elapsedRef.current = Math.min(elapsedRef.current + seconds * 1000, VIEW_MS);
    setElapsed(elapsedRef.current);
  });

  const run = (withTimeout: boolean) => {
    noteEvent(withTimeout ? "ran writes with retries" : "let writes hang");
    setSafe(withTimeout);
    elapsedRef.current = 0;
    setElapsed(0);
    setJobs(
      Array.from({ length: JOBS }, () =>
        runJob({ hangChance: hang / 100, timeoutMs: withTimeout ? 700 : null, maxAttempts: 5 })
      )
    );
  };

  const done = jobs.filter((job) => job.some((a) => a.outcome === "ok" && a.end <= elapsed)).length;
  const stuck = jobs.filter((job) => job.some((a) => a.outcome === "hung" && elapsed > 1000)).length;

  return (
    <LabWindow id="lab-retry" {...labs.retry}>
      <div ref={ref} className="space-y-2 rounded-control border border-panel-border bg-canvas p-4" aria-hidden="true">
        {Array.from({ length: JOBS }, (_, row) => (
          <div key={row} className="flex items-center gap-3">
            <span className="w-10 font-mono text-[11px] text-ink-faint">job {row + 1}</span>
            <div className="relative h-5 flex-1 overflow-hidden rounded-[3px] bg-panel-raised">
              {jobs[row]?.map((attempt) => {
                if (attempt.start > elapsed) return null;
                const end = Math.min(attempt.end, elapsed);
                const finished = attempt.end <= elapsed;
                const color =
                  attempt.outcome === "ok" ? "bg-good" : finished || attempt.outcome === "hung" ? "bg-alarm" : "bg-ink-faint";
                return (
                  <span
                    key={attempt.start}
                    className={`absolute inset-y-0 rounded-[3px] ${color} ${attempt.outcome === "hung" ? "opacity-60" : ""}`}
                    style={{ left: `${(attempt.start / VIEW_MS) * 100}%`, width: `${((end - attempt.start) / VIEW_MS) * 100}%` }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <label className="mt-5 flex items-center gap-3 text-sm text-ink-muted">
        <span className="shrink-0">Writes that hang: {hang}%</span>
        <input
          type="range"
          min="0"
          max="90"
          step="10"
          value={hang}
          onChange={(event) => setHang(Number(event.target.value))}
          className="w-full accent-[oklch(var(--accent))]"
        />
      </label>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn-secondary !px-4 !py-2" onClick={() => run(false)}>
          Run without a timeout
        </button>
        <button className="btn-primary !px-4 !py-2" onClick={() => run(true)}>
          Run with timeout and retries
        </button>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-4">
        <Stat label="written" value={`${done}/${JOBS}`} />
        <Stat label="stuck" value={stuck} alarm={stuck > 0} />
        <Stat label="tries" value={jobs.flat().filter((a) => a.start <= elapsed).length} />
      </div>
      <p className="mt-auto pt-4 text-sm text-ink-muted" role="status">
        {jobs.length === 0
          ? "Pick a run. Red tries hang, the others succeed."
          : stuck > 0
            ? "Hung writes never end, and nobody is told. That is how a job can hang for days."
            : safe
              ? "A hung try is stopped after 0.7 s. The waits between tries double each time."
              : "No write has hung so far."}
      </p>
    </LabWindow>
  );
}
