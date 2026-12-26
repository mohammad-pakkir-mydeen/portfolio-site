import { useRef, useState } from "react";
import { labs } from "../../content";
import { useFrameLoop } from "../../hooks/useFrameLoop";
import { useInView } from "../../hooks/useInView";
import { createBucket, refill, SAFE_LOAD, take, type Bucket } from "../../lab/bucket";
import { noteEvent } from "../../trace/trace";
import LabWindow, { Stat } from "./LabWindow";

const GATE = 0.45;
const SERVICE = 0.86;

interface Packet {
  x: number;
  y: number;
  lane: number;
  state: "coming" | "passed" | "refused";
  age: number;
  /** Only some refused requests show "429", so the text stays readable. */
  labelled: boolean;
}

const readColor = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name);

export default function Limiter() {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const [limited, setLimited] = useState(true);
  const [stats, setStats] = useState({ passed: 0, refused: 0, tokens: 8, load: 0 });
  const sim = useRef({
    bucket: createBucket(),
    packets: [] as Packet[],
    waiting: 0,
    sent: 0,
    nextAuto: 0,
    arrivals: [] as number[],
    passed: 0,
    refused: 0,
    shownAt: 0,
  });

  const send = (count: number) => {
    sim.current.waiting = Math.min(sim.current.waiting + count, 200);
  };

  useFrameLoop(inView, (now, seconds) => {
    const s = sim.current;
    refill(s.bucket, seconds);
    if (now > s.nextAuto) {
      s.nextAuto = now + 600;
      s.waiting += 1;
    }
    const release = Math.min(s.waiting, Math.ceil(seconds * 60));
    s.waiting -= release;
    for (let i = 0; i < release; i++) {
      s.packets.push({ x: -Math.random() * 0.06, y: 0, lane: Math.random() - 0.5, state: "coming", age: 0, labelled: s.sent++ % 6 === 0 });
    }
    for (const p of s.packets) {
      if (p.state === "refused") {
        p.age += seconds;
        p.x -= seconds * (0.08 + (p.lane + 0.5) * 0.3);
        p.y += seconds * p.age * 1.6;
        continue;
      }
      const before = p.x;
      p.x += seconds * 0.45;
      if (before < GATE && p.x >= GATE) {
        if (!limited || take(s.bucket)) {
          p.state = "passed";
          s.passed++;
        } else {
          p.state = "refused";
          s.refused++;
        }
      }
      if (p.x >= SERVICE) s.arrivals.push(now);
    }
    s.packets = s.packets.filter((p) => p.x < SERVICE && p.age < 0.9);
    s.arrivals = s.arrivals.filter((time) => now - time < 1000);

    draw(canvas.current, s, limited);
    if (now - s.shownAt > 150) {
      s.shownAt = now;
      setStats({ passed: s.passed, refused: s.refused, tokens: Math.floor(s.bucket.tokens), load: s.arrivals.length });
    }
  });

  const overloaded = stats.load > SAFE_LOAD;

  return (
    <LabWindow id="lab-limiter" {...labs.limiter}>
      <div ref={ref} className="relative h-56 overflow-hidden rounded-control border border-panel-border bg-canvas">
        <canvas ref={canvas} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary !px-4 !py-2" onClick={() => send(1)}>
            Send 1
          </button>
          <button className="btn-primary !px-4 !py-2" onClick={() => {
              send(60);
              noteEvent(limited ? "sent a burst of 60" : "overloaded the service");
            }}>
            Burst of 60
          </button>
          <button className="btn-secondary !px-4 !py-2" aria-pressed={limited} onClick={() => setLimited(!limited)}>
            Limiter is {limited ? "on" : "off"}
          </button>
        </div>
        <div className="grid grid-cols-4 gap-5">
          <Stat label="tokens" value={limited ? stats.tokens : "–"} />
          <Stat label="passed" value={stats.passed} />
          <Stat label="429 refused" value={stats.refused} />
          <Stat label="load / s" value={stats.load} alarm={overloaded} />
        </div>
      </div>
      <p className="mt-4 text-sm text-ink-muted" role="status">
        {overloaded
          ? "The service is overloaded. This is what the limiter prevents."
          : limited
            ? "The service is safe. Extra requests are refused at the gate."
            : "No limiter. Every request reaches the service. Try a burst."}
      </p>
    </LabWindow>
  );
}

function draw(
  canvas: HTMLCanvasElement | null,
  s: { bucket: Bucket; packets: Packet[]; arrivals: number[] },
  limited: boolean
) {
  const context = canvas?.getContext("2d");
  if (!canvas || !context) return;
  const ratio = Math.min(devicePixelRatio, 2);
  const [width, height] = [canvas.clientWidth, canvas.clientHeight];
  if (canvas.width !== Math.round(width * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const [alarm, good, ink, line] = ["--alarm", "--good", "--ink-muted", "--panel-border"].map(readColor);
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  context.font = '11px "JetBrains Mono Variable", monospace';
  context.textAlign = "center";
  const middle = height / 2;

  // The gate, drawn as a bucket that fills with tokens.
  const gate = width * GATE;
  context.globalAlpha = limited ? 1 : 0.25;
  context.strokeStyle = `oklch(${line})`;
  context.fillStyle = `oklch(${good})`;
  const cell = (height - 70) / s.bucket.capacity;
  for (let i = 0; i < s.bucket.capacity; i++) {
    const y = height - 35 - (i + 1) * cell;
    context.strokeRect(gate - 9, y + 1, 18, cell - 2);
    if (i < Math.floor(s.bucket.tokens)) context.fillRect(gate - 7, y + 3, 14, cell - 6);
  }
  context.fillStyle = `oklch(${ink})`;
  context.fillText(limited ? "tokens" : "limiter off", gate, height - 14);
  context.globalAlpha = 1;

  // The service heats up with its load.
  const heat = Math.min(s.arrivals.length / SAFE_LOAD, 1.6);
  const shake = heat > 1 ? (Math.random() - 0.5) * 6 : 0;
  const service = Math.min(width * SERVICE + 26, width - 32) + shake;
  context.fillStyle = `oklch(${heat > 1 ? alarm : good} / ${0.12 + Math.min(heat, 1) * 0.5})`;
  context.strokeStyle = `oklch(${heat > 1 ? alarm : good})`;
  context.beginPath();
  context.roundRect(service - 24, middle - 34, 48, 68, 4);
  context.fill();
  context.stroke();
  context.fillStyle = `oklch(${ink})`;
  context.fillText(heat > 1 ? "overload" : "service", service, middle + 54);
  context.fillText("clients", 34, height - 14);

  for (const p of s.packets) {
    const spread = p.state === "passed" ? 0.35 : 0.72;
    const y = middle + p.lane * (height - 80) * spread + p.y * height;
    context.globalAlpha = p.state === "refused" ? Math.max(0, 1 - p.age / 0.9) : 1;
    context.fillStyle = `oklch(${p.state === "refused" ? alarm : p.state === "passed" ? good : ink})`;
    context.beginPath();
    context.arc(p.x * width, y, 3.5, 0, Math.PI * 2);
    context.fill();
    if (p.state === "refused" && p.labelled) context.fillText("429", p.x * width, y - 8);
  }
  context.globalAlpha = 1;
}
