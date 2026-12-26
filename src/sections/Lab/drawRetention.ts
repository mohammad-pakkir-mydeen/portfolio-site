import { DELETE_MS, isOverdue, ROWS, SLOTS, STORES, TABLES, TRIGGER_MS, type Profile, type RetentionWorld } from "../../lab/retention";

interface Point {
  x: number;
  y: number;
}
interface Crumb extends Point {
  dx: number;
  dy: number;
  bornAt: number;
}

const color = (name: string, alpha = 1) =>
  `oklch(${getComputedStyle(document.documentElement).getPropertyValue(name)} / ${alpha})`;

/** Where everything stands: in a row on wide screens, from top to bottom on narrow ones. */
function layout(width: number, height: number) {
  const tall = width < 620;
  const table = tall ? { w: (width - 48) / 3, h: 112 } : { w: 150, h: Math.min(92, (height - 60) / 3 - 14) };
  const store = tall ? { w: (width - 48) / 3, h: 118 } : { w: 168, h: Math.min(92, (height - 60) / 3 - 14) };
  const step = (height - 30) / 3;
  return {
    tall,
    /** Where on the line the trigger sits. */
    bolt: tall ? 0.32 : 0.5,
    table,
    store,
    tables: Array.from({ length: TABLES }, (_, i): Point =>
      tall ? { x: 16 + i * (table.w + 8), y: 26 } : { x: 22, y: 24 + i * step }
    ),
    lambda: tall ? { x: width / 2, y: height / 2 + 12 } : { x: width * 0.55, y: height / 2 },
    stores: STORES.map((_, i): Point =>
      tall ? { x: 16 + i * (store.w + 8), y: height - store.h - 12 } : { x: width - store.w - 16, y: 24 + i * step }
    ),
  };
}

type Layout = ReturnType<typeof layout>;

const exit = (l: Layout, i: number): Point =>
  l.tall ? { x: l.tables[i].x + l.table.w / 2, y: l.tables[i].y + l.table.h } : { x: l.tables[i].x + l.table.w, y: l.tables[i].y + l.table.h / 2 };
const entry = (l: Layout, i: number): Point =>
  l.tall ? { x: l.stores[i].x + l.store.w / 2, y: l.stores[i].y } : { x: l.stores[i].x, y: l.stores[i].y + l.store.h / 2 };

/** The two points that bend the line from a to b. */
const bend = (l: Layout, a: Point, b: Point): [Point, Point] =>
  l.tall
    ? [{ x: a.x, y: (a.y + b.y) / 2 }, { x: b.x, y: (a.y + b.y) / 2 }]
    : [{ x: (a.x + b.x) / 2, y: a.y }, { x: (a.x + b.x) / 2, y: b.y }];

function along(l: Layout, a: Point, b: Point, t: number): Point {
  const [c, d] = bend(l, a, b);
  const u = 1 - t;
  const mix = (key: "x" | "y") => u ** 3 * a[key] + 3 * u * u * t * c[key] + 3 * u * t * t * d[key] + t ** 3 * b[key];
  return { x: mix("x"), y: mix("y") };
}

function filePlace(l: Layout, store: number, slot: number): Point {
  const columns = l.tall ? 5 : 10;
  const rows = SLOTS / columns;
  return {
    x: l.stores[store].x + 9 + (slot % columns) * ((l.store.w - 14) / columns),
    y: l.stores[store].y + 25 + Math.floor(slot / columns) * ((l.store.h - 30) / rows),
  };
}

export function createRetentionPicture() {
  let crumbs: Crumb[] = [];
  // The jobs of the last frame, to notice what was deleted since then
  let left = new Map<number, number>();
  let slots = new Map<number, Profile>();

  return function draw(canvas: HTMLCanvasElement, world: RetentionWorld, now: number) {
    const c = canvas.getContext("2d");
    const [width, height] = [canvas.clientWidth, canvas.clientHeight];
    if (!c || !width) return;
    const ratio = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, width, height);
    c.font = '11px "JetBrains Mono Variable", monospace';
    c.textBaseline = "middle";
    const l = layout(width, height);
    const [good, alarm, cool, ink, faint, line] = ["--good", "--alarm", "--accent-cool", "--ink", "--ink-muted", "--panel-border"].map((name) => color(name));
    const panel = color("--panel");

    const box = (x: number, y: number, w: number, h: number, fill: string, stroke: string) => {
      c.beginPath();
      c.roundRect(x, y, w, h, 5);
      c.fillStyle = fill;
      c.fill();
      c.strokeStyle = stroke;
      c.stroke();
    };
    const wire = (a: Point, b: Point, stroke: string, dash: number[]) => {
      const [p, q] = bend(l, a, b);
      c.setLineDash(dash);
      c.lineDashOffset = -now / 60;
      c.strokeStyle = stroke;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.bezierCurveTo(p.x, p.y, q.x, q.y, b.x, b.y);
      c.stroke();
      c.setLineDash([]);
    };

    for (let i = 0; i < TABLES; i++) wire(exit(l, i), l.lambda, line, [3, 5]);
    for (let i = 0; i < STORES.length; i++) wire(l.lambda, entry(l, i), line, [3, 5]);

    // Global tables. The cards behind each one are its copies in other regions.
    for (let i = 0; i < TABLES; i++) {
      const { x, y } = l.tables[i];
      const { w, h } = l.table;
      box(x + 8, y - 8, w, h, panel, line);
      box(x + 4, y - 4, w, h, panel, line);
      box(x, y, w, h, panel, faint);
      c.fillStyle = color("--accent-cool", 0.18);
      c.fillRect(x + 1, y + 1, w - 2, 17);
      c.fillStyle = ink;
      c.textAlign = "left";
      c.fillText(l.tall ? `table ${i + 1}` : `global table ${i + 1}`, x + 7, y + 10);
      const row = (h - 24) / ROWS;
      world.records
        .filter((item) => item.table === i)
        .forEach((item, n) => {
          const late = isOverdue(item, now);
          const life = Math.max(0, (item.dueAt - now) / (item.dueAt - item.createdAt));
          const [rowX, rowY, rowWidth] = [x + 7, y + 22 + n * row, w - 14];
          c.fillStyle = color(late ? "--alarm" : "--good", 0.16);
          c.fillRect(rowX, rowY, rowWidth, row - 3);
          c.fillStyle = late ? alarm : good;
          c.fillRect(rowX, rowY, late ? rowWidth * (0.9 + Math.sin(now / 160 + n) * 0.1) : rowWidth * life, row - 3);
        });
    }

    // Expired records travel to the function. The lightning is the trigger.
    const lit = new Set<number>();
    for (const { profile, arrivesAt } of world.triggers) {
      const t = 1 - (arrivesAt - now) / TRIGGER_MS;
      if (t < 0) continue;
      if (Math.abs(t - l.bolt) < 0.16) lit.add(profile.table);
      for (let tail = 5; tail >= 0; tail--) {
        const p = along(l, exit(l, profile.table), l.lambda, Math.max(0, t - tail * 0.022));
        c.globalAlpha = 1 - tail / 6;
        c.fillStyle = cool;
        c.beginPath();
        c.arc(p.x, p.y, 4.5 - tail * 0.6, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    for (let i = 0; i < TABLES; i++) {
      const p = along(l, exit(l, i), l.lambda, l.bolt);
      const on = lit.has(i);
      const size = on ? 1.35 : 1;
      c.save();
      c.translate(p.x, p.y);
      c.scale(size, size);
      box(-11, -11, 22, 22, on ? cool : panel, on ? cool : faint);
      c.fillStyle = on ? panel : cool;
      c.beginPath();
      [[2, -8], [-5, 1.5], [-0.5, 1.5], [-2, 8], [5, -1.5], [0.5, -1.5]].forEach(([x, y]) => c.lineTo(x, y));
      c.fill();
      c.restore();
    }
    if (!l.tall) {
      const p = along(l, exit(l, 0), l.lambda, l.bolt);
      c.fillStyle = faint;
      c.textAlign = "center";
      c.fillText("trigger", p.x, p.y - 24);
    }

    // Files in the stores
    const files = (profile: Profile, gone: number) => {
      for (let store = gone; store < STORES.length; store++) {
        const { x, y } = filePlace(l, store, profile.slot);
        c.fillStyle = isOverdue(profile, now) && profile.expiresAt !== profile.dueAt ? alarm : good;
        c.beginPath();
        [[0, 0], [6, 0], [9, 3], [9, 12], [0, 12]].forEach(([dx, dy]) => c.lineTo(x + dx, y + dy));
        c.fill();
      }
    };
    STORES.forEach((name, i) => {
      const { x, y } = l.stores[i];
      box(x, y, l.store.w, l.store.h, panel, faint);
      c.fillStyle = ink;
      c.textAlign = "left";
      c.fillText(name, x + 8, y + 12);
    });
    world.records.forEach((profile) => files(profile, 0));
    world.triggers.forEach(({ profile }) => files(profile, 0));

    // The function cuts the files away, one store after the other.
    const seen = new Map<number, number>();
    for (const job of world.jobs) {
      const gone = STORES.length - job.filesLeft;
      files(job.profile, gone);
      seen.set(job.profile.id, job.filesLeft);
      const { x, y } = filePlace(l, gone, job.profile.slot);
      const t = 1 - Math.max(0, job.nextAt - now) / DELETE_MS;
      const from = l.lambda;
      c.strokeStyle = alarm;
      c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(from.x, from.y);
      c.lineTo(from.x + (x + 4 - from.x) * Math.min(t * 1.6, 1), from.y + (y + 6 - from.y) * Math.min(t * 1.6, 1));
      c.stroke();
      c.lineWidth = 1;
    }
    const burst = (profile: Profile, store: number) => {
      const { x, y } = filePlace(l, store, profile.slot);
      for (let i = 0; i < 9; i++) {
        crumbs.push({ x: x + (i % 3) * 3, y: y + Math.floor(i / 3) * 4, dx: (Math.random() - 0.3) * 60, dy: (Math.random() - 0.7) * 60, bornAt: now });
      }
    };
    world.jobs.forEach((job) => {
      if ((left.get(job.profile.id) ?? STORES.length) > job.filesLeft) burst(job.profile, STORES.length - job.filesLeft - 1);
    });
    slots.forEach((profile, id) => left.has(id) && !seen.has(id) && burst(profile, STORES.length - 1));
    slots = new Map(world.jobs.map((job) => [job.profile.id, job.profile]));
    left = seen;
    crumbs = crumbs.filter((crumb) => now - crumb.bornAt < 700);
    c.fillStyle = alarm;
    for (const crumb of crumbs) {
      const age = (now - crumb.bornAt) / 700;
      c.globalAlpha = 1 - age;
      c.fillRect(crumb.x + crumb.dx * age, crumb.y + crumb.dy * age + 40 * age * age, 3, 3);
    }
    c.globalAlpha = 1;

    // The Lambda function
    const work = Math.min(world.jobs.length, 4);
    const size = 30 + Math.sin(now / 90) * work * 0.6;
    c.fillStyle = color("--accent", 0.1 + work * 0.05);
    c.beginPath();
    c.arc(l.lambda.x, l.lambda.y, size + 10 + work * 3, 0, Math.PI * 2);
    c.fill();
    box(l.lambda.x - size, l.lambda.y - size, size * 2, size * 2, work ? color("--accent") : panel, color("--accent"));
    c.fillStyle = work ? color("--canvas") : ink;
    c.textAlign = "center";
    c.font = '600 30px "JetBrains Mono Variable", monospace';
    c.fillText("λ", l.lambda.x, l.lambda.y + 1);
    c.font = '11px "JetBrains Mono Variable", monospace';
    c.fillStyle = faint;
    c.fillText("Lambda", l.lambda.x + (l.tall ? 74 : 0), l.lambda.y + (l.tall ? 0 : 56));
  };
}
