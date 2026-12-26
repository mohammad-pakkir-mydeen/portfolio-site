import { BrainCircuit, Cloud, DatabaseZap, Server } from "lucide-react";

export const engineeringIconMap = {
  backend: Server,
  ai: BrainCircuit,
  data: DatabaseZap,
  cloud: Cloud,
} as const;

export type EngineeringIconKey = keyof typeof engineeringIconMap;
