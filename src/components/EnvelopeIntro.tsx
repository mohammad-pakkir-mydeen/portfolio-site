import { useEffect, useRef } from "react";
import { profile } from "../content";
import { SLOW_START_MS } from "../staticHero";

const SEEN_KEY = "portfolio-intro-seen";
const LENGTH_MS = 1500;

/** Once per tab, not after a slow start, only on the first page, and never for people who ask for less motion. */
export function shouldShowIntro(): boolean {
  return (
    !sessionStorage.getItem(SEEN_KEY) &&
    performance.now() < SLOW_START_MS &&
    !location.hash &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** An envelope opens and shows the name. It takes 1.5 seconds, and a click or a key ends it at once. The motion is in index.css. */
export default function EnvelopeIntro({ onDone }: { onDone: () => void }) {
  const finished = useRef(onDone);
  finished.current = onDone;

  useEffect(() => {
    const finish = () => {
      sessionStorage.setItem(SEEN_KEY, "1");
      finished.current();
    };
    const timer = setTimeout(finish, LENGTH_MS);
    window.addEventListener("pointerdown", finish);
    window.addEventListener("keydown", finish);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", finish);
      window.removeEventListener("keydown", finish);
    };
  }, []);

  const [first, ...rest] = profile.name.split(" ");
  return (
    <div className="intro" aria-hidden="true">
      <div className="intro-envelope">
        <svg width="280" height="200" viewBox="0 0 280 200" fill="oklch(var(--panel-raised))" stroke="oklch(var(--panel-border))" strokeWidth="1.5">
          <rect x="2" y="60" width="276" height="138" rx="8" fill="oklch(var(--panel))" />
          <path className="intro-flap" d="M2 60L140 130L278 60Z" />
          <path d="M2 62L140 142L278 62V190Q278 198 270 198H10Q2 198 2 190Z" />
          <circle cx="140" cy="142" r="8" fill="oklch(var(--accent))" stroke="none" />
        </svg>
      </div>
      <p className="intro-name">
        <span className="block">{first}</span>
        <span className="block text-accent">{rest.join(" ")}</span>
      </p>
    </div>
  );
}
