import Reveal from "../../components/Reveal";
import SectionHeading from "../../components/SectionHeading";
import { skillGroups } from "../../content";
import SkillCard from "./SkillCard";

export default function Skills() {
  return (
    <section data-source="src/sections/Skills" id="skills" className="relative pb-10 pt-28 md:pt-32">
      <div className="section-container">
        <SectionHeading eyebrow="Skills" title="Here is the technical foundation behind my work." />

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {skillGroups.map((group, i) => (
            <Reveal key={group.id} delay={(i % 2) * 0.05}>
              <div className="h-full rounded-card border border-panel-border bg-panel-raised/50 p-6 shadow-card md:p-7">
                <div className="flex items-center gap-2.5">
                  <span className="h-3.5 w-0.5 rounded-full bg-accent-indigo" />
                  <h3 className="font-display text-base font-semibold text-ink">{group.title}</h3>
                </div>
                <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
                  {group.items.map((item) => (
                    <SkillCard key={item} name={item} />
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
