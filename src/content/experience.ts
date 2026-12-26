import type { ExperienceSymbolKey } from "../sections/Experience/symbols";

export interface Metric {
  label: string;
  value: string;
}

export interface JobProject {
  id: string;
  title: string;
  subtitle: string;
  summary: string;
  metrics?: Metric[];
  points: string[];
  /** The path through the system, shown with arrows. */
  flow: string[];
  /** Short badge for the most important result. */
  highlight?: string;
  symbols: ExperienceSymbolKey[];
}

export interface Job {
  id: string;
  company: string;
  shortName: string;
  role: string;
  location: string;
  period: string;
  summary: string;
  badge: string;
  projectsTitle: string;
  projectsIntro: string;
  tech: string[];
  projects: JobProject[];
  impact?: Metric[];
}

/** Newest first. */
export const jobs: Job[] = [
  {
    id: "bisquared",
    company: "BISquared Consulting Ltd",
    shortName: "BISquared",
    role: "AI Product Engineer",
    location: "India",
    period: "Oct 2026 – Dec 2026",
    summary:
      "AI assistant, data pipelines and internal tools for Featherbase, a low-code ERP and data integration platform.",
    badge: "Featherbase",
    projectsTitle: "What I worked on at BISquared",
    projectsIntro:
      "An AI assistant for business data, fixes for a data warehouse, and better dashboards and internal tools.",
    tech: [
      "MCP",
      "GLM",
      "LLM Integration",
      "PostgreSQL",
      "MotherDuck",
      "DuckDB",
      "Data Modelling",
      "SAP Data",
    ],
    projects: [
      {
        id: "feather-ask",
        title: "Feather Ask",
        subtitle: "Featherbase · AI assistant, pre-production",
        summary:
          "An AI assistant that answers questions about business application data in a conversation.",
        points: [
          "Built the assistant with a GLM model and MCP tools that query business application data.",
          "Added management of the user's conversations.",
        ],
        flow: ["Question", "GLM model", "MCP tools", "Business data"],
        symbols: ["ai", "tools"],
      },
      {
        id: "warehouse-reliability",
        title: "Data Warehouse Reliability",
        subtitle: "Featherbase · MotherDuck pipeline",
        summary:
          "Fixed a data warehouse write that had hung for days, and data that did not match between systems.",
        points: [
          "Resolved the hanging write by adding timeout and retry logic to the MotherDuck pipeline.",
          "Investigated and fixed data inconsistencies across PostgreSQL and MotherDuck (DuckDB), including data sourced from SAP systems.",
          "Contributed to data modelling.",
        ],
        flow: ["PostgreSQL", "Pipeline", "MotherDuck (DuckDB)"],
        symbols: ["pipeline", "consistencyCheck", "rca"],
      },
      {
        id: "dashboards-tools",
        title: "Dashboards & Internal Tools",
        subtitle: "Featherbase · Feather Dash and ticketing",
        summary:
          "Correct numbers and a better interface in the reporting, ticketing and forecasting applications.",
        points: [
          "Corrected the filtering logic in Feather Dash, a reporting dashboard built on MotherDuck data.",
          "Added image attachments and ticket status changes to an internal ticketing application.",
          "Debugged AI-generated code and improved the UI of existing dashboard, ticketing and forecasting applications.",
        ],
        flow: ["MotherDuck", "Filters", "Feather Dash"],
        symbols: ["dashboard", "production"],
      },
    ],
  },
  {
    id: "amazon",
    company: "Amazon Development Centre India",
    shortName: "Amazon",
    role: "Software Development Engineer Intern",
    location: "Hyderabad",
    period: "Jan 2026 – Jun 2026",
    summary: "B2C engineering experience supporting Amazon Retail production systems.",
    badge: "Amazon Retail",
    projectsTitle: "Projects Worked on During My Amazon Internship",
    projectsIntro:
      "Production systems, high-scale authorization, and compliance frameworks engineered and deployed at Amazon Development Centre India.",
    tech: [
      "Java",
      "Spring Boot",
      "AWS",
      "DynamoDB Global Tables",
      "Distributed Systems",
      "REST APIs",
      "Burp Suite",
      "Eventual Consistency",
      "Regulatory Compliance",
      "B2C Retail Scale",
    ],
    projects: [
      {
        id: "csm-portal",
        title: "Customer Service Management Portal",
        subtitle: "Amazon Retail · Production Authorization & Ops Platform",
        summary:
          "A fine-grained authorization framework that replaced hardcoded access control across a large internal platform.",
        metrics: [
          { label: "internal teams", value: "40+" },
          { label: "users", value: "700+" },
          { label: "daily requests", value: "10K+" },
        ],
        points: [
          "Designed and implemented a fine-grained authorization framework by integrating a centralized authorization service.",
          "Replaced hardcoded access control for 40+ internal teams and 700+ users.",
          "Eliminated application redeployments for permission updates.",
          "Owned production support and maintenance of a Java Spring Boot and React application handling 10K+ daily requests.",
          "Worked on production incidents, dependency upgrades, security vulnerabilities, and feature enhancements.",
          "Implemented request throttling.",
          "Removed privacy-sensitive logs.",
          "Resolved dependency vulnerabilities.",
          "Used Burp Suite to validate security fixes.",
        ],
        flow: ["React", "Spring Boot", "Authorization service"],
        symbols: ["authorization", "scale", "production", "security", "throttling"],
      },
      {
        id: "data-retention",
        title: "Data Retention Compliance System",
        subtitle: "Amazon Retail · Production Compliance & Lifecycle System",
        summary:
          "A regulatory-compliant hard-deletion framework enabling automated data lifecycle management at large scale.",
        metrics: [
          { label: "regulatory risk mitigated", value: "$11M" },
          { label: "customer profiles", value: "Millions" },
          { label: "requests / second", value: "1M+" },
          { label: "architecture", value: "Multi-region" },
        ],
        points: [
          "Identified and resolved a critical data-retention timing issue that could have resulted in an estimated $11 million regulatory fine.",
          "Designed and implemented a regulatory-compliant hard deletion framework using Java and AWS services.",
          "Automated the deletion: an expired record fires a DynamoDB trigger, and an AWS Lambda function deletes the customer's files across backend systems, with CloudWatch watching.",
          "Performed root cause analysis on an incorrect deletion timestamp workflow.",
          "Redesigned the lifecycle to enable accurate retention scheduling for millions of customer profiles.",
          "Delivered the solution to production for customer profile services operating within backend systems supporting over 1M+ requests/second.",
          "Worked with DynamoDB Global Tables and eventual consistency for the multi-region architecture.",
          "Collaborated with cross-functional teams across India and the US to design, validate, and deploy the solution.",
        ],
        flow: [
          "Record with TTL",
          "DynamoDB trigger",
          "AWS Lambda",
          "Files deleted",
        ],
        highlight: "$11M Regulatory Fix",
        symbols: ["lifecycle", "distributed", "multiregion", "consistency", "rca", "scale"],
      },
    ],
    impact: [
      { value: "$11M", label: "regulatory risk mitigated" },
      { value: "Millions", label: "customer profiles" },
      { value: "1M+", label: "requests / second" },
      { value: "700+", label: "users supported" },
      { value: "40+", label: "internal teams" },
    ],
  },
];
