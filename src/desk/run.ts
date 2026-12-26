import { achievements, education, jobs, nav, profile, projects, skillGroups } from "../content";
import { changeEnvironment, environments } from "../environment";
import { goTo } from "../pages";
import { changeTheme, themes } from "../theme";
import { animalNames } from "../world/animals";
import { foundStore } from "../world/found";
import { openDesk } from "./store";

export interface Actions {
  close: () => void;
}

const external = (url: string) => void window.open(url, "_blank", "noopener");
export const resumeUrl = `${import.meta.env.BASE_URL}resume.pdf`;

const commands: Record<string, { help: string; run: (args: string[], actions: Actions) => string }> = {
  help: {
    help: "list the commands",
    run: () =>
      Object.entries(commands)
        .map(([name, { help }]) => `${name.padEnd(12)}${help}`)
        .join("\n"),
  },
  whoami: {
    help: "who built this",
    run: () => `${profile.name}\n${profile.title}\n${profile.statement}`,
  },
  jobs: {
    help: "where I worked",
    run: () => jobs.map((job) => `${job.period}\n  ${job.role}, ${job.company}`).join("\n"),
  },
  cat: {
    help: "read a job or project, e.g. cat feather-ask",
    run: ([id]) => {
      const work = jobs.flatMap((job) => job.projects);
      const found = work.find((project) => project.id === id);
      if (found) return `${found.title}\n${found.summary}\n${found.points.map((p) => `- ${p}`).join("\n")}`;
      const own = projects.find((project) => project.id === id);
      if (own) return `${own.title}\n${own.description}`;
      return `Files: ${[...work, ...projects].map((project) => project.id).join("  ")}`;
    },
  },
  skills: {
    help: "what I work with",
    run: () => skillGroups.map((group) => `${group.short.padEnd(12)}${group.items.join(", ")}`).join("\n"),
  },
  education: {
    help: "what I studied",
    run: () => `${education.degree}, ${education.score}\n${education.institution}\n${education.period}\n${achievements.dsa.count} ${achievements.dsa.label}`,
  },
  goto: {
    help: `go to a section: ${nav.map((item) => item.id).join(", ")}`,
    run: ([id], { close }) => {
      if (!nav.some((item) => item.id === id)) return `Sections: ${nav.map((item) => item.id).join("  ")}`;
      goTo(id);
      if (innerWidth < 768) close();
      return `Going to ${id}`;
    },
  },
  light: {
    help: `change the light: ${themes.map((theme) => theme.id).join(", ")}`,
    run: ([id]) => {
      const theme = themes.find((item) => item.id === id);
      if (!theme) return `Light: ${themes.map((item) => item.id).join("  ")}`;
      changeTheme(theme.id);
      return `Light: ${theme.label}`;
    },
  },
  environment: {
    help: `go to another place: ${environments.map((environment) => environment.id).join(", ")}`,
    run: ([id]) => {
      const environment = environments.find((item) => item.id === id);
      if (!environment) return `Environments: ${environments.map((item) => item.id).join("  ")}`;
      void changeEnvironment(environment.id);
      return `Environment: ${environment.label}`;
    },
  },
  animals: {
    help: "which animals you have found",
    run: () => {
      openDesk("guide");
      return `${foundStore.get().length} of ${animalNames.length} found`;
    },
  },
  inspect: {
    help: "look inside this page",
    run: () => {
      openDesk("inspector");
      return "Inspector opened";
    },
  },
  resume: { help: "open my resume", run: () => (external(resumeUrl), "Opening the resume") },
  github: { help: "open my GitHub", run: () => (external(profile.links.github), "Opening GitHub") },
  source: {
    help: "open the code of this site",
    run: () => (external(`${profile.links.github}/portfolio-site`), "Opening the source"),
  },
  email: {
    help: "write to me",
    run: () => ((window.location.href = profile.links.email), "Opening your mail app"),
  },
  sudo: { help: "try: sudo hire mohammad", run: (args, actions) => {
    if (args.join(" ").toLowerCase() !== "hire mohammad") return "Permission denied. Try: sudo hire mohammad";
    goTo("contact");
    if (innerWidth < 768) actions.close();
    return "Permission granted. Good choice. The contact links are on screen.";
  } },
};

export const commandNames = [...Object.keys(commands), "clear"];

export function run(line: string, actions: Actions): string {
  const [name, ...args] = line.trim().split(/\s+/);
  const command = Object.hasOwn(commands, name.toLowerCase()) ? commands[name.toLowerCase()] : null;
  return command ? command.run(args, actions) : `${name}: command not found. Type help.`;
}
