import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { climb } from "../../content";
import { useThemeLighting } from "../ThemeLights";
import type { Climate, Plants } from "./climates";
import { plantGeometry, scatter } from "./plants";
import { seeded, type ProgressRef } from "./terrain";

const GROW_SECONDS = 0.9;

/** All plants of one kind. They grow out of the ground when the climate changes. */
function Grove({ plants, seed, progress }: { plants: Plants; seed: number; progress: ProgressRef }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => plantGeometry(plants), [plants]);
  const places = useMemo(() => scatter(plants, seed), [plants, seed]);
  const helper = useMemo(() => new THREE.Object3D(), []);
  const age = useRef(0);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => {
    places.forEach(({ tint, size }, i) => {
      const color = new THREE.Color(plants.tints[Math.floor(tint * plants.tints.length)]);
      mesh.current?.setColorAt(i, color.multiplyScalar(0.8 + size * 0.2));
    });
    if (mesh.current?.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  }, [places, plants]);
  useFrame((_, delta) => {
    if (!mesh.current || age.current >= GROW_SECONDS + 0.6) return;
    // Without motion the clock of the scene stands still: show the grown plants at once.
    age.current = progress.current?.time ? age.current + Math.min(delta, 0.05) : 9;
    places.forEach(({ place, size, turn, tint }, i) => {
      const grown = THREE.MathUtils.smoothstep(age.current - tint * 0.5, 0, GROW_SECONDS);
      helper.position.copy(place);
      helper.rotation.y = turn;
      helper.scale.setScalar(Math.max(size * grown, 0.001));
      helper.updateMatrix();
      mesh.current!.setMatrixAt(i, helper.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, undefined, places.length]} frustumCulled={false}>
      <meshLambertMaterial vertexColors flatShading toneMapped={false} />
    </instancedMesh>
  );
}

const BOX = [18, 11, 18];
const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** What is in the air: snow, leaves, sand or pollen. */
function Air({ air, progress }: { air: Climate["air"]; progress: ProgressRef }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const helper = useMemo(() => new THREE.Object3D(), []);
  const start = useMemo(() => {
    const random = seeded(77);
    return Array.from({ length: air.count }, () => BOX.map((size) => random() * size));
  }, [air.count]);
  useFrame(({ camera }) => {
    const now = progress.current;
    if (!now || !mesh.current) return;
    start.forEach(([x, y, z], i) => {
      const own = 0.7 + (i % 7) * 0.1;
      helper.position.set(
        now.place.x + wrap(x + now.time * air.wind * own - now.place.x, BOX[0]) - BOX[0] / 2,
        now.place.y + wrap(y - now.time * air.fall * own - now.place.y, BOX[1]) - 3.5,
        now.place.z + wrap(z + Math.sin(now.time * 0.8 + i) * 0.35 - now.place.z, BOX[2]) - BOX[2] / 2
      );
      if (air.leaves) helper.rotation.set(now.time * own * 1.6 + i, i, now.time * own + i);
      // Close to the camera it would cover the picture.
      helper.scale.setScalar(air.size * own * THREE.MathUtils.smoothstep(helper.position.distanceTo(camera.position), 1.5, 4) + 0.0001);
      helper.updateMatrix();
      mesh.current!.setMatrixAt(i, helper.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, air.count]} frustumCulled={false}>
      {air.leaves ? <circleGeometry args={[0.7, 5]} /> : <icosahedronGeometry args={[1, 0]} />}
      <meshBasicMaterial color={air.color} side={THREE.DoubleSide} transparent opacity={0.85} toneMapped={false} />
    </instancedMesh>
  );
}

const skyVertex = `
varying vec3 vDirection;
void main() {
  vDirection = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const skyFragment = `
uniform vec3 uSky, uSun, uSunAt;
uniform float uStrength;
varying vec3 vDirection;
void main() {
  vec3 direction = normalize(vDirection);
  float haze = direction.y > 0.0 ? exp(-direction.y * 4.2) : exp(direction.y * 5.0);
  float toSun = acos(clamp(dot(direction, uSunAt), -1.0, 1.0));
  float disc = 1.0 - smoothstep(0.085, 0.09, toSun);
  float halo = exp(-toSun * 5.5) * 0.55;
  vec3 color = mix(uSky, uSun, clamp(disc + halo, 0.0, 1.0));
  gl_FragColor = vec4(color, max(haze * uStrength, max(disc, halo)));
  #include <colorspace_fragment>
}`;

/** The colour above the horizon, which fades into the page. The sun rises while the visitor climbs. */
function Sky({ climate, progress }: { climate: Climate; progress: ProgressRef }) {
  const { glow } = useThemeLighting();
  const mesh = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uSky: { value: new THREE.Color(climate.day) },
      uSun: { value: new THREE.Color(climate.sun) },
      uSunAt: { value: new THREE.Vector3(0, 0, 1) },
      uStrength: { value: 0 },
    }),
    // The first colours only. After that they change smoothly in every frame.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const target = useMemo(() => ({ sky: new THREE.Color(glow ? climate.dusk : climate.day), sun: new THREE.Color(climate.sun) }), [climate, glow]);
  useFrame(({ camera }, delta) => {
    const now = progress.current;
    if (!now || !mesh.current) return;
    mesh.current.position.copy(camera.position);
    const ease = now.time ? 1 - Math.exp(-4 * Math.min(delta, 0.05)) : 1;
    uniforms.uSky.value.lerp(target.sky, ease);
    uniforms.uSun.value.lerp(target.sun, ease);
    uniforms.uStrength.value = THREE.MathUtils.lerp(uniforms.uStrength.value, glow ? 0.6 : 0.9, ease);
    // Always to the right of the mountain top, seen from the camera.
    const angle = Math.atan2(now.place.z - camera.position.z, now.place.x - camera.position.x) + 0.3;
    const height = 0.02 + (now.at / climb.length) * 0.2;
    uniforms.uSunAt.value.set(Math.cos(angle), height, Math.sin(angle)).normalize();
  });
  return (
    <mesh ref={mesh} renderOrder={-2} frustumCulled={false}>
      <sphereGeometry args={[60, 32, 24]} />
      <shaderMaterial uniforms={uniforms} vertexShader={skyVertex} fragmentShader={skyFragment} side={THREE.BackSide} transparent depthWrite={false} />
    </mesh>
  );
}

const seaVertex = `
varying vec3 vPlace;
uniform float uTime;
void main() {
  vPlace = vec3(position.x, 0.0, -position.y);
  vec3 moved = position;
  moved.z += sin(position.x * 0.9 + uTime) * 0.05 + sin(position.y * 1.3 - uTime * 0.8) * 0.04;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(moved, 1.0);
}`;
const seaFragment = `
uniform vec3 uColor;
uniform float uTime, uLight;
varying vec3 vPlace;
void main() {
  vec2 p = vPlace.xz;
  float waves = sin(p.x * 2.3 + uTime * 1.1 + sin(p.y * 1.4) * 1.3) * sin(p.y * 2.9 - uTime * 0.9 + sin(p.x * 1.1) * 1.6);
  float far = length(p);
  vec3 color = uColor * (0.8 + waves * 0.12);
  color = mix(color, vec3(0.95, 1.0, 0.98), smoothstep(0.86, 0.97, waves) * 0.6);
  // Shallow water and foam where the beach begins.
  float shore = far - 13.2 - sin(atan(p.y, p.x) * 5.0 + 4.7) * 0.6;
  color = mix(color, vec3(0.62, 0.93, 0.88), exp(-max(shore, 0.0) * 0.9) * 0.55);
  gl_FragColor = vec4(color * uLight, 1.0 - smoothstep(18.0, 40.0, far));
  #include <colorspace_fragment>
}`;

function Sea({ color, progress }: { color: string; progress: ProgressRef }) {
  const { glow } = useThemeLighting();
  const uniforms = useMemo(
    () => ({ uColor: { value: new THREE.Color(color) }, uTime: { value: 0 }, uLight: { value: 1 } }),
    [color]
  );
  useFrame(() => {
    uniforms.uTime.value = progress.current?.time ?? 0;
    uniforms.uLight.value = glow ? 0.7 : 1;
  });
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.5} renderOrder={-1}>
      <planeGeometry args={[84, 84, 90, 90]} />
      <shaderMaterial uniforms={uniforms} vertexShader={seaVertex} fragmentShader={seaFragment} transparent />
    </mesh>
  );
}

const GULLS = 9;

function Gulls({ progress }: { progress: ProgressRef }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const helper = useMemo(() => new THREE.Object3D(), []);
  const wings = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const points = [0, 0, 0.09, 0, 0, -0.09, 0.42, 0.16, -0.05, 0, 0, 0.09, -0.42, 0.16, -0.05, 0, 0, -0.09];
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    return geometry;
  }, []);
  useEffect(() => () => wings.dispose(), [wings]);
  useFrame(() => {
    const now = progress.current;
    if (!now || !mesh.current) return;
    for (let i = 0; i < GULLS; i++) {
      const angle = now.time * (0.16 + (i % 3) * 0.03) + i * 2.1;
      const r = 3 + (i % 4) * 0.9;
      helper.position.set(now.place.x + Math.cos(angle) * r, now.place.y + 1.9 + (i % 5) * 0.45, now.place.z + Math.sin(angle) * r);
      helper.rotation.y = -angle;
      helper.scale.set(0.8, 0.8 * Math.sin(now.time * 5 + i * 1.7) + 0.3, 0.8);
      helper.updateMatrix();
      mesh.current.setMatrixAt(i, helper.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[wings, undefined, GULLS]} frustumCulled={false}>
      <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}

/** Everything around the mountain that belongs to one climate. */
export default function Nature({ climate, progress }: { climate: Climate; progress: ProgressRef }) {
  return (
    <>
      <Sky climate={climate} progress={progress} />
      {climate.plants.map((plants, i) => (
        <Grove key={plants.kind + plants.tints[0]} plants={plants} seed={i * 991 + 42} progress={progress} />
      ))}
      <Air key={climate.air.color + climate.air.count} air={climate.air} progress={progress} />
      {climate.sea && (
        <>
          <Sea color={climate.sea} progress={progress} />
          <Gulls progress={progress} />
        </>
      )}
    </>
  );
}
