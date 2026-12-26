import type { EnvironmentName } from "../environment";
import { animalUrl, type AnimalName } from "./animals";

const faces: Record<EnvironmentName, AnimalName> = {
  forest: "stag",
  farm: "cow",
  ocean: "dolphin",
  desert: "camel",
  winter: "reindeer",
  autumn: "squirrel",
};

/** A small picture of an environment in its own colours, for the places where one is chosen. */
export default function Postcard({ environment, className = "" }: { environment: EnvironmentName; className?: string }) {
  const url = `url("${animalUrl(faces[environment])}")`;
  return (
    <span data-environment={environment} className={`postcard ${className}`} aria-hidden="true">
      <i className="postcard-sun" />
      <i className="postcard-hill" />
      <i className="postcard-animal" style={{ maskImage: url, WebkitMaskImage: url }} />
      <i className="postcard-ground" />
    </span>
  );
}
