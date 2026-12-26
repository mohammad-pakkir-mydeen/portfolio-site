import { Canvas, useFrame, type CanvasProps, type RootState } from "@react-three/fiber";
import { useIsTouchDevice } from "../hooks/useMediaQuery";
import { countDraw } from "./drawStats";
import ThemeLights from "./ThemeLights";

interface SceneCanvasProps extends CanvasProps {
  /** Draw only while this is true. */
  active: boolean;
}

function DrawCounter() {
  // Before this frame is drawn, `info` still holds the numbers of the last one.
  useFrame(({ gl }) => countDraw(gl.info.render.calls, gl.info.render.triangles));
  return null;
}

function onCreated(state: RootState) {
  // A browser that runs out of graphics memory shows a white box. Hide it until three recovers.
  const canvas = state.gl.domElement;
  canvas.addEventListener("webglcontextlost", () => (canvas.style.visibility = "hidden"));
  canvas.addEventListener("webglcontextrestored", () => (canvas.style.visibility = ""));
  // Find the pointer from the canvas itself, so it stays right when events come from a parent.
  state.setEvents({
    compute: (event, { gl, pointer, raycaster, camera }) => {
      const box = gl.domElement.getBoundingClientRect();
      pointer.set(
        ((event.clientX - box.left) / box.width) * 2 - 1,
        1 - ((event.clientY - box.top) / box.height) * 2
      );
      raycaster.setFromCamera(pointer, camera);
    },
  });
}

/** The only place that creates a 3D canvas, so every scene pauses off screen and has the same limits. */
export default function SceneCanvas({ active, shadows = false, children, ...props }: SceneCanvasProps) {
  const isTouch = useIsTouchDevice();

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      shadows={isTouch ? false : shadows}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      onCreated={onCreated}
      {...props}
    >
      <ThemeLights />
      <DrawCounter />
      {children}
    </Canvas>
  );
}
