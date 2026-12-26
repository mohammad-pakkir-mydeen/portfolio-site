import { PerspectiveCamera } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useEnvironment } from "../environment";
import { climb } from "../content";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { climateLooks, type Climate } from "./climb/climates";
import Hiker from "./climb/Hiker";
import Nature from "./climb/Nature";
import { besideCamp, ground, groundNormal, path, placeAt, RADIUS, stepsAlong, walkedAt, type Progress, type ProgressRef } from "./climb/terrain";
import SceneCanvas from "./SceneCanvas";
import { panelPosition, useStoryView } from "./scrollStory";
import { useThemeLighting } from "./ThemeLights";

/** Turns scrolling into progress, and follows the hiker with the camera. */
function Guide({ progress, containerRef }: { progress: ProgressRef; containerRef: RefObject<HTMLDivElement> }) {
  const reduced = useReducedMotion();
  const camera = useRef<THREE.PerspectiveCamera>(null);
  const fov = useStoryView(camera);
  const target = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ pointer }, delta) => {
    const now = progress.current;
    const position = panelPosition(containerRef.current, climb.length);
    if (!now || position === null || !camera.current) return;
    const step = Math.min(delta, 0.05);
    now.at = reduced ? position : THREE.MathUtils.damp(now.at, position, 5, step);
    if (!reduced) now.time += step;
    placeAt(now.at, now.place);

    // Look from outside, so the mountain is always behind the hiker. Start far away to show all of it.
    const start = 1 - THREE.MathUtils.smoothstep(now.at, 0, 1);
    const angle = Math.atan2(now.place.z, now.place.x) + 0.28 + (reduced ? 0 : pointer.x * 0.1);
    const distance = Math.hypot(now.place.x, now.place.z) + 5.8 + start * 14;
    camera.current.position.set(Math.cos(angle) * distance, now.place.y + 2.3 + start * 4.7, Math.sin(angle) * distance);
    camera.current.lookAt(target.copy(now.place).setY(now.place.y + 0.7 + start * 3.9));
  });

  return <PerspectiveCamera ref={camera} makeDefault fov={fov} near={0.1} far={90} />;
}

const mountainVertex = `
varying vec3 vPlace;
void main() {
  vPlace = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const mountainFragment = `
uniform vec3 uLow, uMid, uHigh, uRock, uHiker;
uniform float uSnowFrom, uLight, uLantern, uIsland;
varying vec3 vPlace;
float random(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(random(i), random(i + vec2(1, 0)), f.x), mix(random(i + vec2(0, 1)), random(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  vec3 normal = normalize(cross(dFdx(vPlace), dFdy(vPlace)));
  float patches = noise(vPlace.xz * 0.9) * 0.6 + noise(vPlace.xz * 3.1) * 0.4;
  float height = vPlace.y + (patches - 0.5) * 2.2;
  vec3 color = mix(uLow, uMid, smoothstep(0.8, 3.4, height));
  color = mix(color, uHigh, smoothstep(6.2, 9.4, height));
  color = mix(color, uRock, smoothstep(0.66, 0.5, normal.y + (patches - 0.5) * 0.2) * 0.8);
  color = mix(color, vec3(0.94, 0.97, 1.0), smoothstep(uSnowFrom, uSnowFrom + 0.9, height + normal.y));
  color *= 0.88 + patches * 0.24;
  color *= 0.5 + 0.7 * max(dot(normal, normalize(vec3(0.5, 0.75, 0.35))), 0.0);
  float d = distance(vPlace, uHiker);
  color *= uLight + uLantern * vec3(1.0, 0.72, 0.42) * exp(-d * 0.75);
  color *= 1.0 - 0.4 * (1.0 - smoothstep(0.12, 0.34, d)); // Shadow at the feet
  float edge = max(uIsland, 1.0 - smoothstep(9.5, 14.6, length(vPlace.xz)));
  gl_FragColor = vec4(color, edge);
  #include <colorspace_fragment>
}`;

function buildMountain() {
  const [rings, segments] = [96, 200];
  const positions: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= rings; i++) {
    for (let j = 0; j <= segments; j++) {
      const [r, angle] = [(i / rings) * RADIUS, (j / segments) * Math.PI * 2];
      const [x, z] = [Math.cos(angle) * r, Math.sin(angle) * r];
      positions.push(x, ground(x, z), z);
      if (i === rings || j === segments) continue;
      const a = i * (segments + 1) + j;
      const b = a + segments + 1;
      index.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const result = new THREE.BufferGeometry();
  result.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  result.setIndex(index);
  return result;
}

function Mountain({ climate, progress }: { climate: Climate; progress: ProgressRef }) {
  const { glow } = useThemeLighting();
  const geometry = useMemo(buildMountain, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const uniforms = useMemo(
    () => ({
      uLow: { value: new THREE.Color("#888888") },
      uMid: { value: new THREE.Color("#888888") },
      uHigh: { value: new THREE.Color("#888888") },
      uRock: { value: new THREE.Color("#888888") },
      uHiker: { value: new THREE.Vector3() },
      uSnowFrom: { value: 12 },
      uLight: { value: 1 },
      uLantern: { value: 0 },
      uIsland: { value: 0 },
    }),
    []
  );
  const target = useMemo(
    () => [climate.low, climate.mid, climate.high, climate.rock].map((color) => new THREE.Color(color)),
    [climate]
  );
  useFrame((_, delta) => {
    const now = progress.current;
    if (!now) return;
    const ease = now.time ? 1 - Math.exp(-4 * Math.min(delta, 0.05)) : 1;
    [uniforms.uLow, uniforms.uMid, uniforms.uHigh, uniforms.uRock].forEach(({ value }, i) => value.lerp(target[i], ease));
    uniforms.uHiker.value.copy(now.place);
    uniforms.uSnowFrom.value = THREE.MathUtils.lerp(uniforms.uSnowFrom.value, Math.min(climate.snowFrom, 16), ease);
    uniforms.uIsland.value = climate.sea ? 1 : 0;
    uniforms.uLight.value = glow ? 0.58 : 1;
    uniforms.uLantern.value = glow ? 0.75 : 0;
  });
  return (
    <mesh geometry={geometry} frustumCulled={false} renderOrder={-1}>
      <shaderMaterial uniforms={uniforms} vertexShader={mountainVertex} fragmentShader={mountainFragment} transparent side={THREE.DoubleSide} />
    </mesh>
  );
}

const STEP_LENGTH = 0.24;

/** Footprints where the hiker walked, and small marks for the way ahead. */
function Trail({ color, progress }: { color: string; progress: ProgressRef }) {
  const prints = useRef<THREE.InstancedMesh>(null);
  const steps = useMemo(() => stepsAlong(STEP_LENGTH), []);
  const ahead = useMemo(() => new Float32Array(path.filter((_, i) => i % 3 === 0).flatMap(({ x, y, z }) => [x, y + 0.06, z])), []);
  useEffect(() => {
    const matrix = new THREE.Matrix4();
    steps.forEach((step, i) => {
      const next = steps[Math.min(i + 1, steps.length - 1)];
      const back = steps[Math.max(i - 1, 0)];
      const up = groundNormal(step.x, step.z);
      const forward = next.clone().sub(back).projectOnPlane(up).normalize();
      const side = up.clone().cross(forward);
      matrix.makeBasis(side, up, forward).setPosition(step.clone().addScaledVector(side, i % 2 ? 0.08 : -0.08).addScaledVector(up, 0.02));
      prints.current?.setMatrixAt(i, matrix);
    });
    if (prints.current) prints.current.instanceMatrix.needsUpdate = true;
  }, [steps]);
  useFrame(() => {
    if (prints.current && progress.current) prints.current.count = Math.floor(walkedAt(progress.current.at) / STEP_LENGTH);
  });
  return (
    <>
      <instancedMesh ref={prints} args={[undefined, undefined, steps.length]} frustumCulled={false}>
        <boxGeometry args={[0.08, 0.02, 0.16]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </instancedMesh>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ahead, 3]} />
        </bufferGeometry>
        <pointsMaterial color={color} size={0.06} transparent opacity={0.6} />
      </points>
    </>
  );
}

/** A tent and a flag per camp. The flag rises when the hiker arrives. */
function Camps({ progress }: { progress: ProgressRef }) {
  const { particles, glow } = useThemeLighting();
  const flags = useRef<(THREE.Group | null)[]>([]);
  const places = useMemo(() => climb.map((_, i) => ({ flag: besideCamp(i, -0.35, 0.45), tent: besideCamp(i, 0.75, 0.75) })), []);
  useFrame(() => {
    const now = progress.current;
    if (!now) return;
    flags.current.forEach((flag, i) => {
      if (!flag) return;
      const up = THREE.MathUtils.smoothstep(now.at, i + 0.6, i + 1);
      flag.position.y = 0.4 + up * 0.75;
      flag.scale.x = 0.05 + up * (0.95 + Math.sin(now.time * 3 + i) * 0.07);
    });
  });
  return (
    <>
      {places.map(({ flag, tent }, i) => {
        const turn = -Math.atan2(flag.z, flag.x) + 1.2;
        return (
          <group key={climb[i].title}>
            <group position={flag} rotation-y={turn}>
              <mesh position={[0, 0.68, 0]}>
                <cylinderGeometry args={[0.02, 0.028, 1.36, 6]} />
                <meshLambertMaterial color="#8a6a48" toneMapped={false} />
              </mesh>
              <group ref={(node) => (flags.current[i] = node)}>
                <mesh position={[0.27, 0, 0]}>
                  <planeGeometry args={[0.54, 0.32]} />
                  <meshBasicMaterial color={particles[0]} side={THREE.DoubleSide} toneMapped={false} />
                </mesh>
              </group>
            </group>
            <group position={tent} rotation-y={turn + 0.4}>
              <mesh position={[0, 0.26, 0]}>
                <coneGeometry args={[0.52, 0.66, 4]} />
                <meshLambertMaterial color="#e9d6ae" emissive="#ff9a3c" emissiveIntensity={glow ? 0.28 : 0} flatShading toneMapped={false} />
              </mesh>
            </group>
          </group>
        );
      })}
    </>
  );
}

export default function ClimbScene({
  active,
  containerRef,
}: {
  active: boolean;
  containerRef: RefObject<HTMLDivElement>;
}) {
  const progress = useRef<Progress>({ at: 0, time: 0, place: path[0].clone() });
  const { glow } = useThemeLighting();
  const look = climateLooks[useEnvironment()];
  return (
    <SceneCanvas active={active} className="!absolute inset-0">
      <ambientLight intensity={glow ? 0.3 : 1.5} />
      <Guide progress={progress} containerRef={containerRef} />
      <Mountain climate={look} progress={progress} />
      <Nature climate={look} progress={progress} />
      <Trail color={look.footprint} progress={progress} />
      <Camps progress={progress} />
      <Hiker progress={progress} />
    </SceneCanvas>
  );
}
