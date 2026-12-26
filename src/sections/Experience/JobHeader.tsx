import { Calendar, MapPin } from "lucide-react";
import type { Job } from "../../content";
import AmazonSmileMark from "./AmazonSmileMark";

export default function JobHeader({ job }: { job: Job }) {
  return (
    <div data-tilt className="card-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {job.id === "amazon" ? (
          <div className="w-40 text-ink">
            <AmazonSmileMark />
          </div>
        ) : (
          <p className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            {job.shortName}
          </p>
        )}
        <span className="rounded-full border border-accent-cyan/40 bg-accent-cyan/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-cyan">
          {job.badge}
        </span>
      </div>

      <div className="mt-6 border-t border-panel-border/70 pt-5">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-indigo">
          {job.company}
        </p>
        <h3 className="mt-2 font-display text-xl font-semibold text-ink sm:text-2xl">{job.role}</h3>
        <p className="mt-2 text-sm text-ink-muted">{job.summary}</p>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs uppercase tracking-[0.16em] text-ink-faint">
          <span className="flex items-center gap-2">
            <Calendar size={13} className="text-accent-indigo" /> {job.period}
          </span>
          <span className="flex items-center gap-2">
            <MapPin size={13} className="text-accent-indigo" /> {job.location}
          </span>
        </div>
      </div>
    </div>
  );
}
