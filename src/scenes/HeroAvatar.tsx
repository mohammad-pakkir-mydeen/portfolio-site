import { ContactShadows, PerspectiveCamera } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, type RefObject } from "react";
import introModel from "../assets/models/intro.glb";
import { useIsTouchDevice } from "../hooks/useMediaQuery";
import { useReducedMotion } from "../hooks/useReducedMotion";
import AvatarModel, { preloadAvatar } from "./AvatarModel";
import { createLens, type Lens } from "./lens";
import ParticleShapes from "./ParticleShapes";
import SceneCanvas from "./SceneCanvas";
import SceneLoader from "./SceneLoader";
import ScrollRig from "./ScrollRig";
import { useThemeLighting } from "./ThemeLights";

preloadAvatar(introModel);

const rotationRange: [number, number] = [-0.3, 0.75];

/** Moves the lens with the mouse. On touch screens it sweeps over the avatar by itself. */
function LensControl({ lens, center }: { lens: Lens; center: [number, number] }) {
  const isTouch = useIsTouchDevice();
  const reduced = useReducedMotion();
  const lighting = useThemeLighting();

  useEffect(() => {
    // The shader writes the colour as it is, so it must already be in screen colours.
    lens.color.value.set(lighting.particles[0]).convertLinearToSRGB();
  }, [lens, lighting]);

  useFrame(({ pointer, gl, clock, viewport }) => {
    const { width, height } = gl.domElement;
    const circle = lens.circle.value;
    let [x, y] = [((pointer.x + 1) / 2) * width, ((pointer.y + 1) / 2) * height];
    let radius = 0;
    if (isTouch) {
      if (!reduced) {
        x = (center[0] / viewport.width + 0.5) * width;
        y = (center[1] / viewport.height + 0.5 + Math.sin(clock.elapsedTime * 0.7) * 0.07) * height;
        radius = width * 0.13;
      }
    } else if (pointer.x !== 0 || pointer.y !== 0) {
      radius = height * 0.12;
    }
    const ease = reduced ? 1 : 0.16;
    circle.x += (x - circle.x) * ease;
    circle.y += (y - circle.y) * ease;
    circle.z += (radius - circle.z) * 0.08;
  });
  return null;
}

/** In the middle under the name on wide screens (1024px, like the text), below the text on narrow ones. */
function useLayout() {
  const { width, height } = useThree((state) => state.viewport);
  const wide = useThree((state) => state.size.width >= 1024);
  return useMemo(() => {
    if (wide) return { scale: 0.86, position: [0, -1.45, 0] as [number, number, number] };
    if (width > height) {
      return { scale: 1, position: [width * 0.24, -1.42, 0] as [number, number, number] };
    }
    const scale = (width / 2.75) * 1.05;
    return { scale, position: [0, -height / 2 + 0.05, 0] as [number, number, number] };
  }, [width, height, wide]);
}

function Scene({ containerRef }: { containerRef: RefObject<HTMLDivElement> }) {
  const lens = useMemo(createLens, []);
  const lighting = useThemeLighting();
  const isTouch = useIsTouchDevice();
  const { scale, position } = useLayout();
  const center: [number, number] = [position[0], position[1] + 1.2 * scale];

  return (
    <>
      <group position={position} scale={scale}>
        <group position={[0, 1.42, -1.6]} scale={0.76}>
          <ParticleShapes count={isTouch ? 5000 : 10000} />
        </group>
        <ScrollRig
          containerRef={containerRef}
          isHero
          rotationRange={rotationRange}
          inertiaSpeed={4.4}
          depthIntensity={0.25}
          pitchIntensity={0.15}
          mouseInfluence={0.12}
        >
          <Suspense fallback={<SceneLoader />}>
            <AvatarModel url={introModel} targetHeight={2.55} lens={lens} />
          </Suspense>
        </ScrollRig>
        {!lighting.glow && !isTouch && (
          <ContactShadows opacity={0.55} scale={6} blur={2.6} far={3} resolution={256} color="#000000" />
        )}
      </group>
      <LensControl lens={lens} center={center} />
    </>
  );
}

export default function HeroAvatar({
  active,
  containerRef,
}: {
  active: boolean;
  containerRef: RefObject<HTMLDivElement>;
}) {
  return (
    <SceneCanvas active={active} shadows className="!absolute inset-0" eventSource={containerRef.current?.closest("section") ?? undefined}>
      <PerspectiveCamera makeDefault fov={30} position={[0, 0, 6.2]} />
      <Scene containerRef={containerRef} />
    </SceneCanvas>
  );
}
