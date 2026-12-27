import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useThemeLighting } from "./ThemeLights";

const SECONDS_PER_SHAPE = 7;
const MORPH_SECONDS = 2.2;
const SHAPES = 4;

/** Reads the pixels of a text and returns random points inside its letters. */
function textPoints(text: string, count: number, width: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 420;
  canvas.height = 180;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.font = "700 150px monospace";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillText(text, 210, 95);
  const { data } = context.getImageData(0, 0, 420, 180);
  const filled: number[] = [];
  for (let i = 0; i < 420 * 180; i++) if (data[i * 4 + 3] > 128) filled.push(i);
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const pixel = filled[Math.floor(Math.random() * filled.length)] ?? 0;
    points[i * 3] = (((pixel % 420) + Math.random()) / 420 - 0.5) * width;
    points[i * 3 + 1] = (0.5 - (Math.floor(pixel / 420) + Math.random()) / 180) * width * (180 / 420);
    points[i * 3 + 2] = (Math.random() - 0.5) * 0.25;
  }
  return points;
}

function shapePoints(count: number, at: (t: number, i: number) => [number, number, number]) {
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) points.set(at(i / count, i), i * 3);
  return points;
}

function buildGeometry(count: number) {
  const golden = Math.PI * (3 - Math.sqrt(5));
  const sphere = shapePoints(count, (t, i) => {
    const y = 1 - 2 * t;
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(i * golden) * r * 1.75, y * 1.75, Math.sin(i * golden) * r * 1.75];
  });
  // Six copies of a store with links between them: a distributed system.
  const cluster = shapePoints(count, (_, i) => {
    const node = i % 6;
    const place = (n: number) => [Math.cos((n / 6) * Math.PI * 2) * 1.8, Math.sin((n / 6) * Math.PI * 2) * 1.45];
    const [x, y] = place(node);
    if (i % 5 < 2) {
      const [x2, y2] = place((node + 1 + (i % 3)) % 6);
      const along = Math.random();
      return [x + (x2 - x) * along, y + (y2 - y) * along, 0];
    }
    const angle = Math.random() * Math.PI * 2;
    return [x + Math.cos(angle) * 0.34, y + (i % 4) * 0.12 - 0.18 + Math.sin(angle) * 0.09, Math.sin(angle) * 0.34];
  });
  const galaxy = shapePoints(count, (t, i) => {
    const r = 0.4 + Math.sqrt(t) * 1.9;
    const angle = r * 2.6 + (i % 3) * ((Math.PI * 2) / 3) + (Math.random() - 0.5) * 0.7;
    return [Math.cos(angle) * r, Math.sin(angle) * r * 0.42 + (Math.random() - 0.5) * 0.16, Math.sin(angle) * r * 0.5];
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(sphere, 3));
  geometry.setAttribute("aCode", new THREE.BufferAttribute(textPoints("</>", count, 3.7), 3));
  geometry.setAttribute("aCluster", new THREE.BufferAttribute(cluster, 3));
  geometry.setAttribute("aGalaxy", new THREE.BufferAttribute(galaxy, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(Float32Array.from({ length: count }, Math.random), 1));
  return geometry;
}

const vertexShader = `
attribute vec3 aCode, aCluster, aGalaxy;
attribute float aSeed;
uniform float uTime, uFrom, uTo, uMorph, uSize, uPulse;
uniform vec2 uPointer;
varying float vSeed;
varying float vAlpha;
vec3 shape(float id) {
  if (id < 0.5) return position;
  if (id < 1.5) return aCode;
  if (id < 2.5) return aCluster;
  return aGalaxy;
}
void main() {
  float t = smoothstep(aSeed * 0.45, aSeed * 0.45 + 0.55, uMorph);
  vec3 p = mix(shape(uFrom), shape(uTo), t);
  float loose = sin(t * 3.14159);
  vec3 drift = vec3(sin(aSeed * 91.0 + uTime), cos(aSeed * 57.0 + uTime * 0.8), sin(aSeed * 33.0 - uTime * 0.6));
  p += drift * (0.018 + loose * 0.7);
  float turn = sin(uTime * 0.25) * 0.45;
  p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
  float ring = uPulse * 4.0;
  float d = length(p.xy);
  p *= 1.0 + 0.35 * exp(-pow((d - ring) * 3.0, 2.0)) * (1.0 - uPulse) * step(0.001, uPulse);
  vec4 view = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * view;
  vec2 away = clip.xy / clip.w - uPointer;
  away.x *= projectionMatrix[1][1] / projectionMatrix[0][0];
  float push = exp(-dot(away, away) * 26.0) * 0.14;
  clip.xy += normalize(away + 0.0001) * push * clip.w;
  gl_Position = clip;
  gl_PointSize = uSize * (0.6 + aSeed * 1.1) * (6.0 / -view.z);
  vSeed = aSeed;
  vAlpha = 0.35 + 0.65 * smoothstep(-9.5, -6.0, view.z);
}`;

const fragmentShader = `
uniform vec3 uColorA, uColorB;
varying float vSeed;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  gl_FragColor = vec4(mix(uColorA, uColorB, smoothstep(0.55, 0.9, vSeed)), vAlpha * smoothstep(0.5, 0.15, d) * 0.62);
  #include <colorspace_fragment>
}`;

/** Particles behind the avatar that turn into a globe, code, a cluster and a galaxy. A click moves on. */
export default function ParticleShapes({ count }: { count: number }) {
  const lighting = useThemeLighting();
  const reduced = useReducedMotion();
  const canvas = useThree((state) => state.gl.domElement);
  const geometry = useMemo(() => buildGeometry(count), [count]);
  const material = useRef<THREE.ShaderMaterial>(null);
  const clock = useRef({ inShape: 0, pulse: 0 });
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFrom: { value: 0 },
      uTo: { value: 0 },
      uMorph: { value: 0 },
      uPulse: { value: 0 },
      uSize: { value: 3 },
      uPointer: { value: new THREE.Vector2(9, 9) },
      uColorA: { value: new THREE.Color() },
      uColorB: { value: new THREE.Color() },
    }),
    []
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    // The canvas lies behind the text, so listen on the section.
    const section = canvas.closest("section");
    const next = (event: Event) => {
      if ((event.target as HTMLElement).closest("a, button")) return;
      clock.current = { inShape: SECONDS_PER_SHAPE, pulse: 0.01 };
    };
    section?.addEventListener("click", next);
    return () => section?.removeEventListener("click", next);
  }, [canvas]);

  useFrame(({ pointer, gl }, delta) => {
    const u = material.current?.uniforms;
    if (!u) return;
    const step = Math.min(delta, 0.05);
    const now = clock.current;
    u.uColorA.value.set(lighting.particles[0]);
    u.uColorB.value.set(lighting.particles[1]);
    u.uSize.value = 3 * gl.getPixelRatio();
    if (reduced) {
      u.uMorph.value = 1;
      return;
    }
    now.inShape += step;
    if (now.inShape > SECONDS_PER_SHAPE) {
      now.inShape = 0;
      u.uFrom.value = u.uTo.value;
      u.uTo.value = (u.uTo.value + 1) % SHAPES;
    }
    if (now.pulse > 0) now.pulse = now.pulse >= 1 ? 0 : now.pulse + step * 1.2;
    u.uTime.value += step;
    u.uMorph.value = Math.min(now.inShape / MORPH_SECONDS, 1);
    u.uPulse.value = now.pulse;
    if (pointer.x !== 0 || pointer.y !== 0) u.uPointer.value.lerp(pointer, 0.15); // It is 0, 0 until the mouse moves.
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        key={String(lighting.glow)}
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={lighting.glow ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
}
