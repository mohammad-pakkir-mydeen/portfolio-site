import { projects } from "../../content";
import SectionHeading from "../../components/SectionHeading";
import ProjectCard from "./ProjectCard";

export default function Projects() {
  return (
    <section
      data-source="src/sections/Projects"
      id="projects"
      className="relative pb-10 pt-28 md:pt-32"
    >
      <div className="section-container">
        <SectionHeading
          eyebrow="Independent & AI Projects"
          title="Beyond my jobs, I build intelligent applications using AI and modern software engineering."
        />

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          {projects.map((project, i) => (
            <ProjectCard
              key={project.id}
              title={project.title}
              description={project.description}
              flow={project.flow}
              index={i}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
