import type { ReactNode, RefObject } from "react";
import SceneSlot from "./SceneSlot";

const panelStyle = "max-w-md max-lg:rounded-card max-lg:border max-lg:border-panel-border max-lg:bg-canvas/85 max-lg:p-5";

/**
 * A 3D scene that stays in place while panels of text scroll over it.
 * The text is normal page text, so the story also works without 3D.
 */
export default function ScrollStory({
  id,
  source,
  intro,
  panels,
  scene,
}: {
  id: string;
  source: string;
  intro: ReactNode;
  panels: { key: string; content: ReactNode }[];
  scene: (props: { active: boolean; containerRef: RefObject<HTMLDivElement> }) => ReactNode;
}) {
  return (
    <section id={id} data-source={source} className="relative">
      <div className="sticky top-0 h-[100lvh] overflow-hidden">
        <SceneSlot className="absolute inset-0">{scene}</SceneSlot>
        {/* Keeps the text readable on wide screens, where it has no card. */}
        <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-3/5 bg-gradient-to-r from-canvas via-canvas/80 to-transparent lg:block" />
      </div>
      <div className="section-container pointer-events-none relative z-10 -mt-[100lvh]">
        <div className="flex min-h-[100svh] flex-col justify-end pb-24 lg:justify-center lg:pb-0">
          <div className={`pointer-events-auto ${panelStyle}`}>{intro}</div>
        </div>
        {panels.map((panel) => (
          <article key={panel.key} className="flex min-h-[85svh] flex-col justify-end pb-24 lg:justify-center lg:pb-0">
            <div className={`pointer-events-auto ${panelStyle}`}>{panel.content}</div>
          </article>
        ))}
      </div>
    </section>
  );
}
