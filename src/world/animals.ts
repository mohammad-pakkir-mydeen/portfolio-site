import type { EnvironmentName } from "../environment";

/** Every animal of the site and where it lives. The drawings are public domain, from phylopic.org: see src/assets/animals/README.md. */
export const animals = {
  stag: { name: "Red deer", home: "forest" },
  deer: { name: "White-tailed deer", home: "forest" },
  fox: { name: "Red fox", home: "forest" },
  bear: { name: "Brown bear", home: "forest" },
  owl: { name: "Eagle owl", home: "forest" },
  cow: { name: "Cow", home: "farm" },
  sheep: { name: "Sheep", home: "farm" },
  rooster: { name: "Rooster", home: "farm" },
  hen: { name: "Hen", home: "farm" },
  horse: { name: "Horse", home: "farm" },
  swallow: { name: "Barn swallow", home: "farm" },
  dolphin: { name: "Bottlenose dolphin", home: "ocean" },
  turtle: { name: "Green turtle", home: "ocean" },
  damselfish: { name: "Damselfish", home: "ocean" },
  butterflyfish: { name: "Butterflyfish", home: "ocean" },
  seahorse: { name: "Seahorse", home: "ocean" },
  tuna: { name: "Albacore tuna", home: "ocean" },
  manta: { name: "Reef manta ray", home: "ocean" },
  whale: { name: "Humpback whale", home: "ocean" },
  shark: { name: "White shark", home: "ocean" },
  octopus: { name: "Octopus", home: "ocean" },
  anglerfish: { name: "Anglerfish", home: "ocean" },
  camel: { name: "Dromedary", home: "desert" },
  fennec: { name: "Fennec fox", home: "desert" },
  lizard: { name: "Monitor lizard", home: "desert" },
  vulture: { name: "Griffon vulture", home: "desert" },
  reindeer: { name: "Reindeer", home: "winter" },
  wolf: { name: "Grey wolf", home: "winter" },
  hare: { name: "Snowshoe hare", home: "winter" },
  snowyowl: { name: "Snowy owl", home: "winter" },
  squirrel: { name: "Red squirrel", home: "autumn" },
  hedgehog: { name: "Hedgehog", home: "autumn" },
  boar: { name: "Wild boar", home: "autumn" },
  goose: { name: "White-fronted goose", home: "autumn" },
  crow: { name: "Crow", home: "autumn" },
} as const satisfies Record<string, { name: string; home: EnvironmentName }>;

export type AnimalName = keyof typeof animals;
export const animalNames = Object.keys(animals) as AnimalName[];

const files = import.meta.glob<string>("../assets/animals/*.svg", { query: "?url", import: "default", eager: true });
export const animalUrl = (name: AnimalName) => files[`../assets/animals/${name}.svg`];
