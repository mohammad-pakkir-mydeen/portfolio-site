import { Leaf, Snowflake, TreePine, Waves, Wheat, type LucideProps } from "lucide-react";
import type { ComponentType } from "react";
import type { EnvironmentName } from "../environment";

const Cactus = ({ size = 16, className }: LucideProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M9 21V6a3 3 0 0 1 6 0v15M15 15h2a3 3 0 0 0 3-3v-2M9 12H7a3 3 0 0 1-3-3V8M5 21h14" />
  </svg>
);

const icons: Record<EnvironmentName, ComponentType<LucideProps>> = {
  forest: TreePine,
  farm: Wheat,
  ocean: Waves,
  desert: Cactus,
  winter: Snowflake,
  autumn: Leaf,
};

export default function EnvironmentIcon({ environment, ...props }: { environment: EnvironmentName } & LucideProps) {
  const Icon = icons[environment];
  return <Icon {...props} />;
}
