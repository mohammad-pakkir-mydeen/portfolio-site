import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import * as THREE from "three";
import { useThemeLighting } from "../ThemeLights";
import { headingAt, walkedAt, type ProgressRef } from "./terrain";

const SKIN = "#c98f66";
const TROUSERS = "#4a4f63";
const LEATHER = "#8a5a35";
const STEP = 0.28;

function Piece({ color, at = [0, 0, 0], turn, children }: {
  color: string;
  at?: [number, number, number];
  turn?: [number, number, number];
  children: ReactNode;
}) {
  return (
    <mesh position={at} rotation={turn}>
      {children}
      <meshLambertMaterial color={color} flatShading toneMapped={false} />
    </mesh>
  );
}

/** The person on the mountain. Walks while the visitor scrolls, and rests at the camps. */
export default function Hiker({ progress }: { progress: ProgressRef }) {
  const { particles } = useThemeLighting();
  const body = useRef<THREE.Group>(null);
  const limbs = useRef<(THREE.Group | null)[]>([]);
  const walk = useRef({ last: 0, effort: 0, turn: headingAt(0) });

  useFrame((_, delta) => {
    const now = progress.current;
    if (!now || !body.current) return;
    const walked = walkedAt(now.at);
    const step = Math.min(delta, 0.05);
    const speed = Math.abs(walked - walk.current.last) / Math.max(delta, 0.001);
    const forward = walked >= walk.current.last - 0.002;
    walk.current.last = walked;
    walk.current.effort = THREE.MathUtils.damp(walk.current.effort, now.time ? Math.min(speed * 1.4, 1) : 0, 8, step);

    const swing = Math.sin((walked / STEP) * Math.PI) * 0.65 * walk.current.effort;
    [swing, -swing, -swing * 0.8, swing * 0.8].forEach((angle, i) => {
      const limb = limbs.current[i];
      if (limb) limb.rotation.x = angle;
    });
    // Turns around when the visitor scrolls back.
    const wanted = headingAt(now.at) + (forward ? 0 : Math.PI);
    const difference = Math.atan2(Math.sin(wanted - walk.current.turn), Math.cos(wanted - walk.current.turn));
    walk.current.turn += difference * (1 - Math.exp(-7 * step));
    body.current.position.copy(now.place);
    body.current.position.y += Math.abs(swing) * 0.05 + Math.sin(now.time * 1.8) * 0.006;
    body.current.rotation.y = walk.current.turn;
  });

  const limb = (i: number) => (node: THREE.Group | null) => {
    limbs.current[i] = node;
  };

  return (
    <group ref={body} scale={1.25}>
      {[-0.07, 0.07].map((x, i) => (
        <group key={x} ref={limb(i)} position={[x, 0.36, 0]}>
          <Piece color={TROUSERS} at={[0, -0.15, 0]}>
            <boxGeometry args={[0.1, 0.3, 0.11]} />
          </Piece>
          <Piece color={LEATHER} at={[0, -0.32, 0.03]}>
            <boxGeometry args={[0.11, 0.08, 0.17]} />
          </Piece>
        </group>
      ))}
      <Piece color={particles[0]} at={[0, 0.51, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 0.32, 7]} />
      </Piece>
      {[-0.15, 0.15].map((x, i) => (
        <group key={x} ref={limb(i + 2)} position={[x, 0.63, 0]}>
          <Piece color={particles[0]} at={[0, -0.09, 0.03]} turn={[-0.35, 0, 0]}>
            <boxGeometry args={[0.07, 0.24, 0.08]} />
          </Piece>
          <Piece color={SKIN} at={[0, -0.2, 0.08]}>
            <boxGeometry args={[0.06, 0.06, 0.06]} />
          </Piece>
          {i === 1 && (
            <Piece color={LEATHER} at={[0.01, -0.24, 0.12]}>
              <cylinderGeometry args={[0.013, 0.013, 0.72, 5]} />
            </Piece>
          )}
        </group>
      ))}
      {/* Backpack with a rolled blanket */}
      <Piece color="#b98a4a" at={[0, 0.54, -0.17]}>
        <boxGeometry args={[0.24, 0.3, 0.15]} />
      </Piece>
      <Piece color={particles[1]} at={[0, 0.73, -0.17]} turn={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.055, 0.055, 0.3, 8]} />
      </Piece>
      <Piece color={SKIN} at={[0, 0.77, 0.01]}>
        <icosahedronGeometry args={[0.1, 1]} />
      </Piece>
      <Piece color="#d8b878" at={[0, 0.83, 0.01]}>
        <cylinderGeometry args={[0.17, 0.18, 0.02, 12]} />
      </Piece>
      <Piece color="#d8b878" at={[0, 0.88, 0.01]}>
        <cylinderGeometry args={[0.075, 0.1, 0.1, 10]} />
      </Piece>
    </group>
  );
}
