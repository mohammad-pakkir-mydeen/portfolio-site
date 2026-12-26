import { useThree } from "@react-three/fiber";
import { useEffect, type RefObject } from "react";
import * as THREE from "three";

/**
 * Which panel of a ScrollStory is on screen: 0 for the intro, 1 for the first panel, and so on.
 * Between panels the number moves fast, and at a panel it rests.
 */
export function panelPosition(container: HTMLElement | null, panels: number): number | null {
  const box = container?.closest("section")?.getBoundingClientRect();
  if (!box) return null;
  const progress = THREE.MathUtils.clamp(-box.top / (box.height - innerHeight), 0, 1) * panels;
  const whole = Math.floor(progress);
  return whole + THREE.MathUtils.smoothstep(progress - whole, 0.12, 0.88);
}

/** Moves the picture away from the text: to the right on wide screens, up on narrow ones. Returns the angle of view. */
export function useStoryView(camera: RefObject<THREE.PerspectiveCamera>): number {
  const { width, height } = useThree((state) => state.size);
  const wide = width > 900;
  useEffect(() => {
    camera.current?.setViewOffset(width, height, wide ? -width * 0.2 : 0, wide ? 0 : height * 0.17, width, height);
  }, [camera, width, height, wide]);
  return wide ? 42 : 60;
}
