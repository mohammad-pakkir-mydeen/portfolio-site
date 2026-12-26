import type { EnvironmentName } from "../../environment";

export type PlantKind = "round" | "pine" | "snowyPine" | "palm" | "cactus" | "rock";

export interface Plants {
  kind: PlantKind;
  count: number;
  /** Lowest and highest ground they grow on. */
  between: [number, number];
  tints: string[];
}

export interface Climate {
  /** Ground from the foot to the top, and steep places. */
  low: string;
  mid: string;
  high: string;
  rock: string;
  /** Snow lies above this height. */
  snowFrom: number;
  footprint: string;
  /** Colour above the horizon, for dark and for light themes. */
  dusk: string;
  day: string;
  sun: string;
  plants: Plants[];
  air: { color: string; size: number; count: number; wind: number; fall: number; leaves?: boolean };
  sea?: string;
}

export const climateLooks: Record<EnvironmentName, Climate> = {
  forest: {
    low: "#5b8f52",
    mid: "#3f7048",
    high: "#7f8a78",
    rock: "#6b6f62",
    snowFrom: 10.8,
    footprint: "#d8cfa0",
    dusk: "#4f8f6c",
    day: "#cfe6d8",
    sun: "#f7e8aa",
    plants: [
      { kind: "pine", count: 230, between: [0.6, 9], tints: ["#2f6440", "#3b7549", "#285a3e"] },
      { kind: "round", count: 60, between: [0.6, 4], tints: ["#5d9a3f", "#74ad48"] },
    ],
    air: { color: "#e9f08c", size: 0.03, count: 90, wind: 0.25, fall: -0.2 },
  },
  farm: {
    low: "#d3b352",
    mid: "#7f9a46",
    high: "#8d8878",
    rock: "#77705f",
    snowFrom: 10.8,
    footprint: "#c9b184",
    dusk: "#e8964a",
    day: "#a9d6ee",
    sun: "#ffd98a",
    plants: [
      { kind: "round", count: 170, between: [0.6, 6], tints: ["#5d9a3f", "#74ad48", "#488538"] },
      { kind: "pine", count: 90, between: [5, 9], tints: ["#3b6f41", "#467d48"] },
    ],
    air: { color: "#ffe89a", size: 0.03, count: 90, wind: 0.25, fall: -0.2 },
  },
  autumn: {
    low: "#b98a45",
    mid: "#94632f",
    high: "#84786c",
    rock: "#6d5c4c",
    snowFrom: 11.2,
    footprint: "#e6c890",
    dusk: "#d96a3a",
    day: "#f3cf9b",
    sun: "#ffbf7a",
    plants: [
      { kind: "round", count: 210, between: [0.6, 7], tints: ["#d8742a", "#c2472c", "#e3a637", "#a8552a"] },
      { kind: "pine", count: 60, between: [4, 9], tints: ["#4d6b3c", "#5a7440"] },
    ],
    air: { color: "#e2853a", size: 0.13, count: 110, wind: 0.7, fall: 0.8, leaves: true },
  },
  winter: {
    low: "#dfe8f0",
    mid: "#cfdce8",
    high: "#eef4f9",
    rock: "#76838f",
    snowFrom: 8,
    footprint: "#8ea3b8",
    dusk: "#5d83b5",
    day: "#cfe0ee",
    sun: "#e6f0ff",
    plants: [{ kind: "snowyPine", count: 230, between: [0.6, 8.5], tints: ["#ffffff", "#dfeae6"] }],
    air: { color: "#ffffff", size: 0.035, count: 320, wind: 0.35, fall: 0.9 },
  },
  desert: {
    low: "#e0b06c",
    mid: "#cb8850",
    high: "#a9603d",
    rock: "#8f4f35",
    snowFrom: 99,
    footprint: "#8a5a36",
    dusk: "#f0743c",
    day: "#f8dba6",
    sun: "#ffe0a0",
    plants: [
      { kind: "cactus", count: 75, between: [0.4, 6.5], tints: ["#5f8a4c", "#6f9a58"] },
      { kind: "rock", count: 90, between: [0.3, 10], tints: ["#b8774a", "#9c5f3e"] },
    ],
    air: { color: "#ffdca0", size: 0.018, count: 220, wind: 2.4, fall: 0.08 },
  },
  ocean: {
    low: "#ecd8a6",
    mid: "#64a05a",
    high: "#7c8a74",
    rock: "#8b8069",
    snowFrom: 99,
    footprint: "#fff0c8",
    dusk: "#3f9db0",
    day: "#a5dcea",
    sun: "#fff0b8",
    plants: [
      { kind: "palm", count: 80, between: [0.75, 3.4], tints: ["#5fa04e", "#73b058"] },
      { kind: "round", count: 130, between: [3, 8], tints: ["#4f9150", "#62a558"] },
    ],
    air: { color: "#ffffff", size: 0.02, count: 60, wind: 1.1, fall: 0.05 },
    sea: "#2590a8",
  },
};
