import { ArrowDown, ArrowRight } from "lucide-react";
import { lazy } from "react";
import ScrollStory from "../../components/ScrollStory";
import { climb } from "../../content";
import { goTo } from "../../pages";

const ClimbScene = lazy(() => import("../../scenes/ClimbScene"));

/** My path from school until now. Scrolling climbs the mountain. */
export default function Climb() {
  return (
    <ScrollStory
      id="climb"
      source="src/sections/Climb"
      scene={(scene) => <ClimbScene {...scene} />}
      intro={
        <>
          <span className="eyebrow">My path</span>
          <h2 className="h2 mt-3">It was never a straight line up.</h2>
          <p className="body-lead mt-4">Five camps, from school until now.</p>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <span className="flex items-center gap-2 font-mono text-sm text-accent">
              <ArrowDown size={16} /> Scroll to climb
            </span>
            <button
              className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
              onClick={() => goTo("lab")}
            >
              Skip the climb
            </button>
          </div>
        </>
      }
      panels={climb.map((camp, i) => ({
        key: camp.title,
        content: (
          <>
            <p className="font-mono text-sm text-accent">{camp.period}</p>
            <h3 className="mt-3 font-display text-3xl leading-tight tracking-tight text-ink md:text-4xl">{camp.title}</h3>
            <p className="mt-4 leading-relaxed text-ink-muted">{camp.text}</p>
            {i === climb.length - 1 && (
              <button className="btn-primary mt-6" onClick={() => goTo("contact")}>
                Climb with me <ArrowRight size={16} />
              </button>
            )}
          </>
        ),
      }))}
    />
  );
}
