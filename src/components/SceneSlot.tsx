import { Component, createContext, Suspense, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";

/** False while the land comes up in the opening: starting 3D at the same time would make it stutter. */
export const ScenesAllowed = createContext(true);

/** If 3D fails (no WebGL, download error), leave the space empty and keep the page working. */
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const STAY_MS = 350;

/** Lets the text appear and the page slide in before the 3D code takes the processor. Safari has no requestIdleCallback. */
function whenIdle(start: () => void) {
  let id = 0;
  const timer = setTimeout(() => {
    if ("requestIdleCallback" in window) id = requestIdleCallback(start, { timeout: 1500 });
    else start();
  }, STAY_MS);
  return () => {
    clearTimeout(timer);
    if (id) cancelIdleCallback(id);
  };
}

interface SceneSlotProps {
  className: string;
  label?: string;
  children: (scene: { active: boolean; containerRef: RefObject<HTMLDivElement> }) => ReactNode;
}

/**
 * Holds the place of a 3D scene. The scene is loaded when the visitor gets near it,
 * and `active` is true only while it is on screen. Give it a scene made with React.lazy.
 */
export default function SceneSlot({ className, label, children }: SceneSlotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const allowed = useContext(ScenesAllowed);
  const [near, setNear] = useState(false);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    let cancelStart = () => {};
    const loader = new IntersectionObserver(
      ([entry]) => {
        cancelStart(); // Visitors who only pass through a page do not start its scene.
        if (!entry.isIntersecting) return;
        cancelStart = whenIdle(() => {
          loader.disconnect();
          setNear(true);
        });
      },
      { rootMargin: "700px 0px" }
    );
    const visibility = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    loader.observe(node);
    visibility.observe(node);
    return () => {
      loader.disconnect();
      visibility.disconnect();
      cancelStart();
    };
  }, []);

  return (
    <div ref={containerRef} className={className}>
      {near && allowed && (
        <SceneBoundary>
          <Suspense fallback={null}>{children({ active, containerRef })}</Suspense>
        </SceneBoundary>
      )}
      {label && <span className="sr-only">{label}</span>}
    </div>
  );
}
