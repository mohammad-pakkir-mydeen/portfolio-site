import { ArrowRight, Mail } from "lucide-react";
import { Fragment, lazy, useContext, useEffect, type CSSProperties } from "react";
import { changeEnvironment, environments, useEnvironment } from "../../environment";
import SceneSlot, { ScenesAllowed } from "../../components/SceneSlot";
import { profile } from "../../content";
import { goTo } from "../../pages";
import { heroLook, nameParts } from "../../staticHero";
import Postcard from "../../world/Postcard";

const loadAvatar = () => import("../../scenes/HeroAvatar");
const HeroAvatar = lazy(loadAvatar);

/** The name, letter by letter for the eye and in one piece for screen readers. */
function Name() {
  return (
    <h1 aria-label={profile.name} className={heroLook.name}>
      {nameParts().map((word, i) => (
        <Fragment key={i}>
          <span aria-hidden="true" className="hero-word">
            {word.map(({ letter, index }) => (
              <span key={index} className="rise-letter" style={{ "--i": index } as CSSProperties}>
                {letter}
              </span>
            ))}
          </span>{" "}
        </Fragment>
      ))}
    </h1>
  );
}

function EnvironmentCards() {
  const environment = useEnvironment();
  return (
    <div role="group" aria-label="Pick an environment" className="grid max-w-xl grid-cols-6 gap-2 rounded-card border border-panel-border bg-panel p-3 pb-2 shadow-card max-sm:gap-1.5 max-sm:p-2 lg:grid-cols-3 lg:gap-3 lg:p-4 lg:pb-3">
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
  const landComes = !useContext(ScenesAllowed);

  // Use the time of the opening to download the avatar. Without the opening
  // the text comes first, and SceneSlot starts the download when the browser is idle.
  useEffect(() => {
    if (landComes) loadAvatar().catch(() => {}); // SceneSlot handles a failed download.
  }, [landComes]);

  return (
    <section id="home" data-source="src/sections/Hero" className={heroLook.section}>
      <SceneSlot className="absolute inset-x-0 inset-y-0 z-[2]" label="3D avatar of Mohammad Pakkir Mydeen">
        {(scene) => <HeroAvatar {...scene} />}
      </SceneSlot>

      <Name />

      <div className={heroLook.sides}>
        <div className={heroLook.side}>
          <p className={heroLook.available}>
            <span className="h-2 w-2 animate-pulse-soft rounded-full bg-accent" />
            {profile.availability}
          </p>
          <p className={heroLook.title}>{profile.title}</p>
          <p className={heroLook.statement}>{profile.statement}</p>

          <div className="mt-7 flex flex-wrap items-center gap-3 lg:grid lg:w-72 lg:grid-cols-2 lg:*:justify-center">
            <button className="btn-primary lg:col-span-2" onClick={() => goTo("lab")}>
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
        </div>

        <div className={`${heroLook.side} max-lg:mt-8`} style={{ "--late": 1 } as CSSProperties}>
          <EnvironmentCards />
        </div>
      </div>
    </section>
  );
}
