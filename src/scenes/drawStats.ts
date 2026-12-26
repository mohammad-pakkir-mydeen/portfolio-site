/** What the 3D scenes drew, for the inspector. Each scene adds its numbers for every frame. */
const total = { calls: 0, triangles: 0, frames: 0 };

export function countDraw(calls: number, triangles: number) {
  total.calls += calls;
  total.triangles += triangles;
  total.frames += 1;
}

/** Numbers since the last call, then starts again at zero. */
export function takeDrawStats() {
  const result = { ...total };
  total.calls = total.triangles = total.frames = 0;
  return result;
}
