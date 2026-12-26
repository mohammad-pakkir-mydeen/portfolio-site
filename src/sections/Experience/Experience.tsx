import { lazy, useState } from "react";
import CountUp from "../../components/CountUp";
import LitText from "../../components/LitText";
import SceneSlot from "../../components/SceneSlot";
import { jobs } from "../../content";
import ExperienceCard from "./ExperienceCard";
import JobHeader from "./JobHeader";

const ExperienceAvatar = lazy(() => import("../../scenes/ExperienceAvatar"));

export default function Experience() {
  const [hoveredProject, setHoveredProject] = useState<string | null>(null);

  return (
    <section data-source="src/sections/Experience" id="experience" className="relative overflow-visible pb-10 pt-28 md:pt-32">
      <div className="section-container">
        <p className="eyebrow">Experience</p>
        <div className="mt-5 max-w-3xl">
          <h2 className="font-display text-4xl font-semibold tracking-tight text-ink md:text-6xl">
            <LitText>Engineering at scale.</LitText>
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-muted md:text-lg">
            From authorization, security and compliance in Amazon's distributed backend systems to
            AI assistants and data pipelines at BISquared.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="space-y-6">
            {jobs.map((job) => (
              <JobHeader key={job.id} job={job} />
            ))}
          </div>

          <SceneSlot
            className="relative h-[380px] w-full sm:h-[460px] lg:h-[560px]"
            label="3D avatar representing focus and determination while tackling engineering challenges"
          >
            {({ active, containerRef }) => (
              <ExperienceAvatar
                active={active}
                containerRef={containerRef}
                highlighted={hoveredProject !== null}
              />
            )}
          </SceneSlot>
        </div>

        {jobs.map((job) => (
          <div key={job.id} id={`experience-${job.id}`} className="mt-16">
            <div className="flex flex-col justify-between gap-4 border-b border-panel-border pb-6 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent-indigo">
                  {job.role} · {job.period}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-ink md:text-3xl">
                  {job.projectsTitle}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted md:text-base">
                  {job.projectsIntro}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 py-5">
              <span className="mr-2 font-mono text-[11px] uppercase tracking-[0.2em] text-accent-indigo">
                Core Tech & Focus:
              </span>
              {job.tech.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-panel-border bg-panel-raised px-3 py-1 font-mono text-xs text-ink-muted transition-colors duration-200 hover:border-accent-indigo/40 hover:text-ink"
                >
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-3 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
              {job.projects.map((project, i) => (
                <ExperienceCard
                  key={project.id}
                  project={project}
                  label={`${job.shortName} Project 0${i + 1}`}
                  index={i}
                  wide={i === job.projects.length - 1 && job.projects.length % 2 === 1}
                  active={hoveredProject === project.id}
                  onHover={setHoveredProject}
                />
              ))}
            </div>

            {job.impact && (
              <div className="mt-12 border-t border-panel-border pt-8">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-faint">
                  Measured impact at {job.shortName}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-6 md:grid-cols-5">
                  {job.impact.map(({ value, label }) => (
                    <div key={label} className="group">
                      <p className="font-display text-3xl font-semibold text-accent-indigo transition-transform duration-300 group-hover:-translate-y-0.5 md:text-4xl">
                        <CountUp value={value} />
                      </p>
                      <p className="mt-2 text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
