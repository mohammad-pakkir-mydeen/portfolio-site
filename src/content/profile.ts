/** The file in Google Drive. To update it, use "Manage versions" there: the link stays the same. */
const resumeId = "1lZtcD_FW_x611ChYdQlAYJtrpm4JifXP";
export const resume = {
  open: `https://drive.google.com/file/d/${resumeId}/view`,
  preview: `https://drive.google.com/file/d/${resumeId}/preview`,
  download: `https://drive.google.com/uc?export=download&id=${resumeId}`,
};

export const profile = {
  name: "Mohammad Pakkir Mydeen",
  title: "Software Engineer",
  availability: "Available for Software Engineer / SDE roles",
  statement:
    "Building scalable backend systems, AI tools, and data pipelines.",
  links: {
    github: "https://github.com/mohammad-pakkir-mydeen",
    linkedin: "https://linkedin.com/in/mohammad-pakkir-mydeen",
    email: "mailto:mohammadpakkirmydeen@gmail.com",
    leetcode: "https://leetcode.com/u/mohammadpakkirmydeen",
  },
};

export const aboutCards = [
  {
    id: "backend",
    title: "Backend & Distributed Systems",
    description:
      "Designing and maintaining services that hold up under real traffic: clean APIs, sound data models, and clear reasoning about consistency and failure.",
  },
  {
    id: "ai",
    title: "AI Tools",
    description:
      "Connecting language models to real business data through MCP tools, and checking and debugging what AI-generated code really does.",
  },
  {
    id: "data",
    title: "Data Pipelines",
    description:
      "Keeping databases and warehouses in agreement, and making pipelines more dependable with timeouts and retries.",
  },
  {
    id: "cloud",
    title: "Cloud & Infrastructure",
    description:
      "Working with cloud-native building blocks to ship systems that scale and stay observable in production.",
  },
] as const;

export const aboutBackground = [
  "AI and Data Science",
  "Backend engineering",
  "LLM integration",
  "Data pipelines",
  "Cloud",
  "Distributed systems",
  "Problem solving",
];

export const education = {
  degree: "B.Tech in AI and Data Science",
  institution: "St. Joseph's College of Engineering, Chennai",
  score: "85.6%",
  period: "Nov 2022 – May 2026",
};

export const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "climb", label: "My path" },
  { id: "lab", label: "Lab" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "achievements", label: "Impact" },
  { id: "contact", label: "Contact" },
];
