/**
 * Small drawing helpers. Every shape is a piece of an SVG path, so a whole layer of land is one element.
 * All of them turn clockwise: two shapes in opposite directions would cut a hole where they overlap.
 */

export const WIDTH = 3200;
export const HEIGHT = 360;

export const n = (value: number) => Math.round(value * 10) / 10;

/** The same numbers on every visit, so the land always looks the same. */
export function seeded(seed: number) {
  let state = seed * 7919 + 1;
  return () => ((state = (state * 16807) % 2147483647) - 1) / 2147483646;
}

export const circle = (x: number, y: number, r: number) =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 1 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 1 ${n(-2 * r)} 0Z`;
export const box = (x: number, y: number, w: number, h: number) => `M${n(x)} ${n(y)}v${n(-h)}h${n(w)}v${n(h)}Z`;
export const shape = (points: [number, number][]) => {
  const area = points.reduce((sum, [x, y], i) => sum + x * points[(i + 1) % points.length][1] - points[(i + 1) % points.length][0] * y, 0);
  return `M${(area < 0 ? [...points].reverse() : points).map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;
};

/** A shape drawn in a square of 1 by 1 with its foot in the middle of the lower edge. */
const placed = (x: number, y: number, s: number, points: [number, number][]) =>
  shape(points.map(([px, py]) => [x + px * s, y - py * s]));

/** `body` has the colour of the land, `light` is snow or roof edges, `glow` is lit windows. */
export interface Drawing {
  body: string;
  light?: string;
  glow?: string;
}

type Plant = (x: number, y: number, s: number, random: () => number) => Drawing;

const pineTier = (x: number, y: number, s: number, wide: number, low: number, high: number): [number, number][] => [
  [x - s * wide, y - s * low],
  [x - s * wide * 0.45, y - s * (low + (high - low) * 0.42)],
  [x, y - s * high],
  [x + s * wide * 0.45, y - s * (low + (high - low) * 0.42)],
  [x + s * wide, y - s * low],
  [x, y - s * (low + 0.035)],
];
const pineTiers = [
  [0.27, 0.1, 0.52],
  [0.21, 0.32, 0.74],
  [0.14, 0.55, 1],
];

export const pine: Plant = (x, y, s) => ({
  body: box(x - s * 0.03, y + 6, s * 0.06, s * 0.2) + pineTiers.map(([w, a, b]) => shape(pineTier(x, y, s, w, a, b))).join(""),
});

/** The same tree with snow on the upper side of its branches. */
export const snowyPine: Plant = (x, y, s) => ({
  ...pine(x, y, s, () => 0),
  light: pineTiers
    .map(([w, a, b]) => {
      const at = (across: number, up: number): [number, number] => [x + s * w * across, y - s * (a + (b - a) * up)];
      return shape([at(-0.8, 0.12), at(-0.42, 0.42), at(0, 1), at(0.42, 0.42), at(0.62, 0.2), at(0.3, 0.36), at(0.12, 0.3), at(-0.1, 0.45), at(-0.36, 0.26)]);
    })
    .join(""),
});

export const roundTree: Plant = (x, y, s, random) => ({
  body:
    shape([[x - s * 0.05, y + 6], [x - s * 0.025, y - s * 0.4], [x + s * 0.025, y - s * 0.4], [x + s * 0.05, y + 6]]) +
    [[0, 0.68, 0.27], [-0.21, 0.52, 0.19], [0.22, 0.54, 0.2], [-0.12, 0.8, 0.17], [0.14, 0.82, 0.15]]
      .map(([cx, cy, r]) => circle(x + cx * s, y - cy * s, r * s * (0.9 + random() * 0.2)))
      .join(""),
});

/** A tree that has lost its leaves: every branch splits in two. */
export const bareTree: Plant = (x, y, s, random) => {
  let body = "";
  const branch = (bx: number, by: number, angle: number, length: number, width: number) => {
    const [ex, ey] = [bx + Math.sin(angle) * length, by - Math.cos(angle) * length];
    const [sx, sy] = [Math.cos(angle) * width, Math.sin(angle) * width];
    body += shape([[bx - sx, by - sy], [ex - sx * 0.6, ey - sy * 0.6], [ex + sx * 0.6, ey + sy * 0.6], [bx + sx, by + sy]]);
    if (length < s * 0.09) return;
    branch(ex, ey, angle - 0.25 - random() * 0.35, length * (0.66 + random() * 0.12), width * 0.62);
    branch(ex, ey, angle + 0.25 + random() * 0.35, length * (0.66 + random() * 0.12), width * 0.62);
  };
  branch(x, y + 6, (random() - 0.5) * 0.15, s * 0.32, s * 0.028);
  return { body };
};

export const cactus: Plant = (x, y, s) => {
  const r1 = s * 0.05;
  const arm = (side: number, from: number, to: number) => {
    const [inner, outer, low] = [x + side * r1, x + side * s * 0.21, y - from * s];
    const up = [`H${n(outer)}Q${n(outer + side * r1)} ${n(low)} ${n(outer + side * r1)} ${n(low - r1)}V${n(y - to * s)}`, `V${n(low - 2 * r1)}H${n(inner)}Z`];
    const down = [`V${n(low - 2 * r1)}H${n(outer - r1)}V${n(y - to * s)}`, `V${n(low - r1)}Q${n(outer + r1)} ${n(low)} ${n(outer)} ${n(low)}H${n(inner)}Z`];
    return `M${n(inner)} ${n(low)}${(side < 0 ? up : down).join(`a${n(r1)} ${n(r1)} 0 0 1 ${n(2 * r1)} 0`)}`;
  };
  const r = s * 0.07;
  return { body: `M${n(x - r)} ${n(y + 6)}V${n(y - s + r)}a${n(r)} ${n(r)} 0 0 1 ${n(2 * r)} 0V${n(y + 6)}Z${arm(-1, 0.34, 0.68)}${arm(1, 0.46, 0.84)}` };
};

export const palm: Plant = (x, y, s) => {
  const [tx, ty] = [x + s * 0.18, y - s * 0.85];
  const leaves = [-1.05, -0.62, -0.2, 0.25, 0.68, 1.1].map((a) => {
    const [ex, ey] = [tx + Math.sin(a * 1.6) * s * 0.44, ty - Math.cos(a * 1.6) * s * 0.2 + s * 0.12];
    const middle = Math.min(ty, ey);
    const [out, back] = a < 0 ? [0.02, 0.16] : [0.16, 0.02];
    return `M${n(tx)} ${n(ty)}Q${n((tx + ex) / 2)} ${n(middle - s * out)} ${n(ex)} ${n(ey)}Q${n((tx + ex) / 2)} ${n(middle - s * back)} ${n(tx)} ${n(ty)}Z`;
  });
  return {
    body: `M${n(x - s * 0.05)} ${n(y + 6)}Q${n(x + s * 0.02)} ${n(y - s * 0.5)} ${n(tx - s * 0.02)} ${n(ty)}h${n(s * 0.05)}Q${n(x + s * 0.1)} ${n(y - s * 0.5)} ${n(x + s * 0.05)} ${n(y + 6)}Z${leaves.join("")}`,
  };
};

export const bush: Plant = (x, y, s, random) => ({
  body: [-0.5, -0.2, 0.12, 0.42].map((cx) => circle(x + cx * s, y - s * 0.12, s * (0.2 + random() * 0.14))).join(""),
});

const blade = (x: number, y: number, h: number, lean: number, w: number) =>
  `M${n(x - w)} ${n(y)}Q${n(x + lean * 0.2)} ${n(y - h * 0.6)} ${n(x + lean)} ${n(y - h)}Q${n(x + lean * 0.4 + w)} ${n(y - h * 0.5)} ${n(x + w)} ${n(y)}Z`;

export const fern: Plant = (x, y, s, random) => ({
  body: [-0.9, -0.55, -0.2, 0.2, 0.55, 0.9].map((a) => blade(x, y + 6, s * (0.65 + random() * 0.35) * (1.2 - Math.abs(a) * 0.45), a * s * 0.8, s * 0.045)).join(""),
});

export const mushroom: Plant = (x, y, s) => ({
  body: box(x - s * 0.1, y + 4, s * 0.2, s * 0.6 + 4) + `M${n(x - s * 0.48)} ${n(y - s * 0.5)}Q${n(x)} ${n(y - s * 1.35)} ${n(x + s * 0.48)} ${n(y - s * 0.5)}Z`,
});

export const hayBale: Plant = (x, y, s) => ({ body: circle(x, y - s * 0.45, s * 0.5) });

export const rock: Plant = (x, y, s, random) => ({
  body: placed(x, y + 6, s, [[-0.6, 0], [-0.5, 0.3 + random() * 0.1], [-0.15, 0.55 + random() * 0.15], [0.25, 0.45], [0.55, 0.2], [0.62, 0]]),
});

/** A table mountain. */
export const mesa: Plant = (x, y, s) => ({
  body: placed(x, y + 30, s, [[-0.95, 0], [-0.72, 0.3], [-0.58, 0.36], [-0.54, 0.78], [-0.3, 0.8], [-0.26, 0.86], [0.34, 0.84], [0.4, 0.7], [0.56, 0.68], [0.6, 0.34], [0.78, 0.26], [1, 0]]),
});

export const barn: Plant = (x, y, s) => ({
  body:
    placed(x, y + 8, s, [[-0.62, 0], [-0.62, 0.52], [-0.68, 0.5], [-0.46, 0.78], [0, 0.98], [0.46, 0.78], [0.68, 0.5], [0.62, 0.52], [0.62, 0]]) +
    placed(x, y + 8, s, [[0.78, 0], [0.78, 1.02], [0.83, 1.12], [0.92, 1.16], [1.01, 1.12], [1.06, 1.02], [1.06, 0]]),
  glow: placed(x, y + 8, s, [[-0.09, 0.6], [-0.09, 0.74], [0.09, 0.74], [0.09, 0.6]]),
  light: (
    [
      [[-0.21, 0], [-0.21, 0.43], [0.21, 0.43], [0.21, 0], [0.18, 0], [0.18, 0.4], [-0.18, 0.4], [-0.18, 0]],
      [[-0.18, 0.02], [0.155, 0.4], [0.18, 0.4], [-0.155, 0.02]],
      [[0.18, 0.02], [-0.155, 0.4], [-0.18, 0.4], [0.155, 0.02]],
    ] as [number, number][][]
  )
    .map((points) => placed(x, y + 8, s, points))
    .join(""),
});

/** The tower only. Its sails turn, so they are an element of their own. */
export const windmill: Plant = (x, y, s) => ({
  body: placed(x, y + 8, s, [[-0.2, 0], [-0.12, 0.84], [-0.13, 0.86], [-0.08, 0.96], [0, 1], [0.08, 0.96], [0.13, 0.86], [0.12, 0.84], [0.2, 0]]),
  glow: placed(x, y + 8, s, [[-0.035, 0.5], [-0.035, 0.58], [0.035, 0.58], [0.035, 0.5]]),
});

export const cabin: Plant = (x, y, s) => ({
  body: placed(x, y + 10, s, [[-0.6, 0], [-0.6, 0.38], [0.24, 0.38], [0.24, 0.92], [0.38, 0.92], [0.38, 0.38], [0.6, 0.38], [0.6, 0]]) + placed(x, y + 10, s, [[-0.76, 0.36], [-0.4, 0.78], [0.4, 0.78], [0.76, 0.36]]),
  light: placed(x, y + 10, s, [[-0.8, 0.36], [-0.42, 0.84], [0.24, 0.84], [0.24, 0.78], [-0.36, 0.76], [-0.7, 0.36]]) + placed(x, y + 10, s, [[0.38, 0.84], [0.42, 0.84], [0.8, 0.36], [0.7, 0.36], [0.38, 0.76]]),
  glow:
    placed(x, y + 10, s, [[-0.4, 0.13], [-0.4, 0.28], [-0.22, 0.28], [-0.22, 0.13]]) + placed(x, y + 10, s, [[0.24, 0.13], [0.24, 0.28], [0.42, 0.28], [0.42, 0.13]]),
});

export const lighthouse: Plant = (x, y, s) => ({
  body:
    placed(x, y + 8, s, [[-0.13, 0], [-0.075, 0.74], [-0.12, 0.74], [-0.12, 0.78], [-0.06, 0.78], [-0.06, 0.89], [-0.09, 0.89], [0, 1], [0.09, 0.89], [0.06, 0.89], [0.06, 0.78], [0.12, 0.78], [0.12, 0.74], [0.075, 0.74], [0.13, 0]]),
  light: placed(x, y + 8, s, [[-0.117, 0.18], [-0.102, 0.38], [0.102, 0.38], [0.117, 0.18]]) + placed(x, y + 8, s, [[-0.089, 0.55], [-0.077, 0.72], [0.077, 0.72], [0.089, 0.55]]),
  glow: placed(x, y + 8, s, [[-0.045, 0.79], [-0.045, 0.88], [0.045, 0.88], [0.045, 0.79]]),
});

export const boat: Plant = (x, y, s) => ({
  body: placed(x, y + 4, s, [[-0.5, 0.16], [-0.36, 0], [0.34, 0], [0.54, 0.18]]) + placed(x, y + 4, s, [[-0.02, 0.18], [-0.02, 1], [0.02, 1], [0.02, 0.18]]),
  light: placed(x, y + 4, s, [[0.05, 0.24], [0.05, 0.96], [0.46, 0.24]]) + placed(x, y + 4, s, [[-0.05, 0.24], [-0.05, 0.84], [-0.36, 0.24]]),
});

/** Branching coral. */
export const coral: Plant = (x, y, s, random) => {
  let body = "";
  const branch = (bx: number, by: number, angle: number, length: number, r: number) => {
    const [ex, ey] = [bx + Math.sin(angle) * length, by - Math.cos(angle) * length];
    const [sx, sy] = [Math.cos(angle) * r, Math.sin(angle) * r];
    body += shape([[bx - sx, by - sy], [ex - sx * 0.8, ey - sy * 0.8], [ex + sx * 0.8, ey + sy * 0.8], [bx + sx, by + sy]]) + circle(ex, ey, r * 0.85);
    if (length < s * 0.14) return;
    const parts = random() > 0.6 ? [-0.55, 0, 0.55] : [-0.42, 0.42];
    for (const turn of parts) branch(ex, ey, angle + turn + (random() - 0.5) * 0.3, length * (0.66 + random() * 0.14), r * 0.78);
  };
  branch(x, y + 8, 0, s * 0.32, s * 0.05);
  return { body };
};

export const fanCoral: Plant = (x, y, s) => ({
  body: [-0.9, -0.6, -0.3, 0, 0.3, 0.6, 0.9].map((a) => {
    const [ex, ey] = [x + Math.sin(a) * s * 0.8, y - Math.cos(a) * s * 0.9];
    return `M${n(x - s * 0.03)} ${n(y + 8)}Q${n(x + Math.sin(a) * s * 0.2)} ${n(y - s * 0.4)} ${n(ex)} ${n(ey)}A${n(s * 0.09)} ${n(s * 0.09)} 0 0 1 ${n(ex + s * 0.1)} ${n(ey + s * 0.05)}Q${n(x + Math.sin(a) * s * 0.3)} ${n(y - s * 0.35)} ${n(x + s * 0.03)} ${n(y + 8)}Z`;
  }).join(""),
});

export const kelp: Plant = (x, y, s, random) => {
  const [lean, w] = [(random() - 0.5) * s * 0.3, s * 0.018];
  let body = `M${n(x - w)} ${n(y + 8)}C${n(x - w + lean)} ${n(y - s * 0.35)} ${n(x - lean)} ${n(y - s * 0.65)} ${n(x + lean)} ${n(y - s)}C${n(x - lean + w)} ${n(y - s * 0.65)} ${n(x + w + lean)} ${n(y - s * 0.35)} ${n(x + w)} ${n(y + 8)}Z`;
  for (let i = 1; i < 9; i++) {
    const t = i / 9;
    const cx = x + lean * (3 * (1 - t) ** 2 * t - 3 * (1 - t) * t ** 2 + t ** 3);
    const side = i % 2 ? 1 : -1;
    const [cy, reach] = [y - s * t, side * s * 0.13 * (1.1 - t * 0.5)];
    const leaf = side > 0 ? [0.5, -0.09, -0.4, 0.06] : [0.6, 0, -0.5, -0.03];
    body += `M${n(cx)} ${n(cy)}q${n(reach * leaf[0])} ${n(s * leaf[1])} ${n(reach)} ${n(-s * 0.06)}q${n(reach * leaf[2])} ${n(s * leaf[3])} ${n(-reach)} ${n(s * 0.06)}Z`;
  }
  return { body };
};

/** A row of grass or wheat. `ear` makes the top thick. */
export function grass(from: number, to: number, step: number, height: number, ear: boolean, seed: number, at: (x: number) => number) {
  const random = seeded(seed);
  let body = "";
  for (let x = from; x < to; x += step * (0.6 + random() * 0.8)) {
    const [h, lean, y] = [height * (0.7 + random() * 0.4), (random() - 0.35) * height * 0.35, at(x) + 4];
    body += blade(x, y, h, lean, ear ? 0.9 : 1.6);
    if (ear) body += `M${n(x + lean)} ${n(y - h * 0.72)}q-4 ${n(-h * 0.16)} ${n(lean * 0.35)} ${n(-h * 0.36)}q5 ${n(h * 0.18)} ${n(-lean * 0.35)} ${n(h * 0.36)}Z`;
  }
  return body;
}

export function fence(from: number, to: number, at: (x: number) => number, height: number) {
  let body = "";
  const step = height * 1.5;
  for (let x = from; x < to; x += step) {
    const [y, next] = [at(x), at(x + step)];
    body += box(x - 2.5, y + 6, 5, height + 6);
    for (const up of [0.42, 0.82]) body += shape([[x, y - height * up], [x + step, next - height * up], [x + step, next - height * up - 3.5], [x, y - height * up - 3.5]]);
  }
  return body;
}
