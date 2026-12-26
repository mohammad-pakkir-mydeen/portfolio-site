import { ContactShadows, PerspectiveCamera } from "@react-three/drei";
import { Suspense, type RefObject } from "react";
import epModel from "../assets/models/ep.glb";
import AvatarModel, { preloadAvatar } from "./AvatarModel";
import SceneCanvas from "./SceneCanvas";
import SceneLoader from "./SceneLoader";
import ScrollRig from "./ScrollRig";
import { useThemeLighting } from "./ThemeLights";

preloadAvatar(epModel);

const rotationRange: [number, number] = [-0.45, 0.65];

export default function ExperienceAvatar({
  active,
  containerRef,
  highlighted,
}: {
  active: boolean;
  containerRef: RefObject<HTMLDivElement>;
  /** True while the visitor points at a project. */
  highlighted: boolean;
}) {
  const lighting = useThemeLighting();

  return (
    <SceneCanvas active={active} shadows className="!absolute inset-0">
      <PerspectiveCamera makeDefault fov={30} position={[0, 1.3, 6.2]} />
      <pointLight
        position={[-2.5, 2.2, -1.5]}
        color={lighting.rim}
        intensity={highlighted ? 1.8 : 0.5}
      />
      <ScrollRig
        containerRef={containerRef}
        rotationRange={rotationRange}
        inertiaSpeed={4.5}
        depthIntensity={0.24}
        pitchIntensity={0.12}
        mouseInfluence={0.1}
        shiftX={highlighted ? 0.08 : 0}
      >
        <Suspense fallback={<SceneLoader />}>
          <AvatarModel url={epModel} targetHeight={2.55} idleBob={false} playAnimation />
        </Suspense>
      </ScrollRig>
      <ContactShadows opacity={0.5} scale={6} blur={2.4} far={3} resolution={256} />
    </SceneCanvas>
  );
}
