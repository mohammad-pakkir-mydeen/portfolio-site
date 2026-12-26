import { profile } from "./content/profile.ts";

/** Later than this after opening the page, the opening animation no longer plays (components/EnvelopeIntro.tsx). */
export const SLOW_START_MS = 500;

/** Runs when the styles are ready. Until SLOW_START_MS has passed, the opening animation may still come first. */
const wait = `<script>{const wait=sessionStorage.getItem("portfolio-intro-seen")?0:${SLOW_START_MS}-performance.now(),root=document.documentElement;if(wait>0)root.style.setProperty("--wait",wait+"ms");else root.dataset.shown=""}</script>`;

/**
 * The name and title as plain HTML, put into index.html when the site is built (see vite.config.ts).
 * On a slow connection visitors read them before the code has arrived. React then replaces them.
 * The classes are those of sections/Hero, so nothing moves.
 */
export const staticHero = `<div id="root"><div class="static-hero section-container flex min-h-[100svh] items-start pt-28 lg:items-center lg:pb-12"><div class="max-w-2xl"><p class="mb-6 flex items-center gap-2 font-mono text-sm text-accent"><span class="h-2 w-2 rounded-full bg-accent"></span>${profile.availability}</p><p class="font-display text-[clamp(2.7rem,11vw,4.2rem)] leading-[0.98] tracking-tight text-ink lg:text-[clamp(3.6rem,6vw,6rem)]" style="font-weight:var(--display-weight)">${profile.name
  .split(" ")
  .map((word) => `<span class="block">${word}</span>`)
  .join("")}</p><p class="mt-6 font-display text-xl text-accent-cyan sm:text-2xl">${profile.title}</p><p class="body-lead mt-3 max-w-lg">${profile.statement}</p></div></div></div>${wait}`;
