import { ArrowRight, Mail } from "lucide-react";
import { lazy, useContext, useEffect } from "react";
import { changeEnvironment, environments, useEnvironment } from "../../environment";
import SceneSlot, { ScenesAllowed } from "../../components/SceneSlot";
import { profile } from "../../content";
import { goTo } from "../../pages";
import Postcard from "../../world/Postcard";

const loadAvatar = () => import("../../scenes/HeroAvatar");
const HeroAvatar = lazy(loadAvatar);

/** The name, letter by letter for the eye and in one piece for screen readers. */
function Name() {
  let index = 0;
  return (
    <h1
      aria-label={profile.name}
      className="font-display text-[clamp(2.7rem,11vw,4.2rem)] leading-[0.98] tracking-tight text-ink lg:text-[clamp(3.6rem,6vw,6rem)]"
    >
      {profile.name.split(" ").map((word) => (
        <span key={word} aria-hidden="true" className="block">
          {[...word].map((letter) => (
            <span key={index} className="rise-letter" style={{ "--i": index++ } as React.CSSProperties}>
              {letter}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

function EnvironmentCards() {
  const environment = useEnvironment();
  return (
    <div role="group" aria-label="Pick an environment" className="mt-8 grid max-w-xl grid-cols-6 gap-2 rounded-card border border-panel-border bg-panel p-3 pb-2 shadow-card max-sm:gap-1.5 max-sm:p-2">
      {environments.map((item) => (
        <button
          key={item.id}
          aria-pressed={item.id === environment}
          onClick={(event) => void changeEnvironment(item.id, { x: event.clientX || innerWidth / 2, y: event.clientY || innerHeight / 2 })}
          className="postcard-button"
        >
          <Postcard environment={item.id} />
          <span className="block pt-1.5 text-center text-xs text-ink max-sm:text-[11px]">{item.label}</span>
        </button>
      ))}
    </div>
  );
}

export default function Hero() {
  const introPlaying = !useContext(ScenesAllowed);

  // Use the time of the opening animation to download the avatar. Without the animation
  // the text comes first, and SceneSlot starts the download when the browser is idle.
  useEffect(() => {
    if (introPlaying) loadAvatar().catch(() => {}); // SceneSlot handles a failed download.
  }, [introPlaying]);

  return (
    <section
      id="home"
      data-source="src/sections/Hero"
      className="hero relative flex min-h-[100svh] flex-col overflow-hidden pt-28"
    >
      <SceneSlot className="absolute inset-x-0 inset-y-0" label="3D avatar of Mohammad Pakkir Mydeen">
        {(scene) => <HeroAvatar {...scene} />}
      </SceneSlot>

      <div className="section-container relative z-10 flex flex-1 items-start pb-[112vw] lg:items-center lg:pb-12">
        <div className="max-w-2xl">
          <p className="mb-6 flex items-center gap-2 font-mono text-sm text-accent">
            <span className="h-2 w-2 animate-pulse-soft rounded-full bg-accent" />
            {profile.availability}
          </p>

          <Name />

          <div className="animate-fade-up">
            <p className="mt-6 font-display text-xl text-accent-cyan sm:text-2xl">{profile.title}</p>
            <p className="body-lead mt-3 max-w-lg">{profile.statement}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button className="btn-primary" onClick={() => goTo("lab")}>
                Try my work live
                <ArrowRight size={16} />
              </button>
              <button className="btn-secondary" onClick={() => goTo("experience")}>
                Experience
              </button>
              <button className="btn-secondary max-sm:!hidden" onClick={() => goTo("contact")}>
                <Mail size={16} />
                Contact
              </button>
            </div>

            <EnvironmentCards />
          </div>
        </div>
      </div>
    </section>
  );
}
