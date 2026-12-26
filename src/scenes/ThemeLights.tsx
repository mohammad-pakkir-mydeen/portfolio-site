import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useEnvironment, type EnvironmentName } from "../environment";
import { useTheme, type ThemeName } from "../theme";

type ThemeLighting = {
  ambient: number;
  key: string;
  keyIntensity: number;
  rim: string;
  rimIntensity: number;
  fill: string;
  fillIntensity: number;
  environmentIntensity: number;
  /** Dark background: particles add light instead of covering it, and no shadow is needed. */
  glow: boolean;
  particles: [string, string];
};

/** The two accents of each environment, for dark and for light pages. They match the hues in index.css. */
const accents: Record<EnvironmentName, { dark: [string, string]; light: [string, string] }> = {
  forest: { dark: ["#a4d65e", "#ffd97a"], light: ["#2f6b1c", "#7a6200"] },
  farm: { dark: ["#ffc64a", "#a9d978"], light: ["#7d5a00", "#3d6b1c"] },
  ocean: { dark: ["#35d0d6", "#ffe08a"], light: ["#00707a", "#7a6200"] },
  desert: { dark: ["#ffa14f", "#ff8fa8"], light: ["#93500c", "#9c3352"] },
  winter: { dark: ["#8cc8ff", "#7ff0c4"], light: ["#1f5f94", "#0f6b52"] },
  autumn: { dark: ["#ff8a4a", "#ffc861"], light: ["#a8401a", "#8a5a00"] },
};

type Strength = Omit<ThemeLighting, "rim" | "fill" | "particles">;

const strengths: Record<ThemeName, Strength> = {
  night: { ambient: 0.75, key: "#fff1e6", keyIntensity: 2.1, rimIntensity: 34, fillIntensity: 16, environmentIntensity: 0.6, glow: true },
  day: { ambient: 0.62, key: "#fff8e9", keyIntensity: 1.35, rimIntensity: 6, fillIntensity: 4, environmentIntensity: 0.32, glow: false },
};

/** The environment colours the light, the light of the day decides how strong it is. */
export function useThemeLighting(): ThemeLighting {
  const theme = useTheme();
  const environment = useEnvironment();
  return useMemo(() => {
    const strength = strengths[theme];
    const particles = accents[environment][strength.glow ? "dark" : "light"];
    return { ...strength, rim: particles[0], fill: particles[1], particles };
  }, [theme, environment]);
}

export default function ThemeLights() {
  const lighting = useThemeLighting();
  const ambient = useRef<THREE.AmbientLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);
  const rim = useRef<THREE.PointLight>(null);
  const fill = useRef<THREE.PointLight>(null);
  const [targetKey, targetRim, targetFill] = useMemo(
    () => [lighting.key, lighting.rim, lighting.fill].map((color) => new THREE.Color(color)),
    [lighting]
  );

  useFrame((_, delta) => {
    const easing = 1 - Math.exp(-4 * delta);
    if (ambient.current) ambient.current.intensity = THREE.MathUtils.lerp(ambient.current.intensity, lighting.ambient, easing);
    if (key.current) {
      key.current.intensity = THREE.MathUtils.lerp(key.current.intensity, lighting.keyIntensity, easing);
      key.current.color.lerp(targetKey, easing);
    }
    if (rim.current) {
      rim.current.intensity = THREE.MathUtils.lerp(rim.current.intensity, lighting.rimIntensity, easing);
      rim.current.color.lerp(targetRim, easing);
    }
    if (fill.current) {
      fill.current.intensity = THREE.MathUtils.lerp(fill.current.intensity, lighting.fillIntensity, easing);
      fill.current.color.lerp(targetFill, easing);
    }
  });

  return (
    <>
      <ambientLight ref={ambient} intensity={lighting.ambient} />
      <directionalLight
        ref={key}
        position={[3, 5, 4]}
        intensity={lighting.keyIntensity}
        color={lighting.key}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight ref={rim} position={[-3, 2, -2]} intensity={lighting.rimIntensity} color={lighting.rim} />
      <pointLight ref={fill} position={[3, 1.2, -3]} intensity={lighting.fillIntensity} color={lighting.fill} />
      {/* Reflections from a few light panels, drawn once. An HDR picture would be a 1.5 MB download. */}
      <Environment
        key={lighting.key + lighting.fill}
        resolution={64}
        frames={1}
        environmentIntensity={lighting.environmentIntensity}
      >
        <color attach="background" args={["#8d8a88"]} />
        <Lightformer position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} intensity={2.2} color={lighting.key} />
        <Lightformer position={[5, 2, 4]} scale={[5, 6, 1]} intensity={2} color={lighting.key} target={[0, 1, 0]} />
        <Lightformer position={[-6, 2, 0]} scale={[4, 6, 1]} intensity={1.2} color={lighting.fill} target={[0, 1, 0]} />
      </Environment>
    </>
  );
}
