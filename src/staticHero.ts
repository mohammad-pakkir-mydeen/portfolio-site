import { profile } from "./content/profile.ts";

/** The look of the first page. sections/Hero uses the same classes, so nothing moves when React takes over. */
export const heroLook = {
  section: "hero relative flex min-h-[100svh] flex-col overflow-hidden pt-24 lg:pt-[max(5.25rem,10.5svh)]",
  name: "hero-name section-container relative z-[1] font-display text-ink",
  sides: "hero-sides section-container relative z-10 flex flex-1 flex-col lg:flex-row lg:items-start lg:justify-between",
  side: "opening-in lg:w-[21rem]",
  available: "flex items-center gap-2 font-mono text-[13px] text-ink max-sm:text-xs lg:whitespace-nowrap lg:text-xs",
  title: "mt-4 font-display text-2xl leading-tight text-ink lg:text-4xl",
  statement: "body-lead !text-ink mt-3 max-w-lg lg:max-w-[17rem]",
};

/** Every letter rises from behind the lower edge of its word. */
export const nameParts = () => {
  let index = 0;
  return profile.name.split(" ").map((word) => [...word].map((letter) => ({ letter, index: index++ })));
};

const name = nameParts()
  .map((word) => `<span class="hero-word">${word.map(({ letter, index }) => `<span class="rise-letter" style="--i:${index}">${letter}</span>`).join("")}</span>`)
  .join(" ");

/**
 * The first page as plain HTML, put into index.html when the site is built (see vite.config.ts).
 * On a slow connection the opening starts and the name is there before the code has arrived. React then takes over.
 */
export const staticHero = `<div id="root"><div class="static-hero ${heroLook.section}"><p class="${heroLook.name}">${name}</p><div class="${heroLook.sides}"><div class="${heroLook.side}"><p class="${heroLook.available}"><span class="h-2 w-2 rounded-full bg-accent"></span>${profile.availability}</p><p class="${heroLook.title}">${profile.title}</p><p class="${heroLook.statement}">${profile.statement}</p></div></div></div></div>`;
