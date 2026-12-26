import { useRef, useState } from "react";
import { labs } from "../../content";
import { useFrameLoop } from "../../hooks/useFrameLoop";
import { useInView } from "../../hooks/useInView";
import { addProfile, createRetention, isOverdue, repairDates, stepRetention } from "../../lab/retention";
import { noteEvent } from "../../trace/trace";
import { createRetentionPicture } from "./drawRetention";
import LabWindow from "./LabWindow";

const SAVE_EVERY_MS = 750;
const BURST = 6;

export default function Retention() {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0 });
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(createRetention());
  const picture = useRef(createRetentionPicture());
  const time = useRef({ now: 0, nextSave: 0 }); // Stops while nobody looks, so nothing happens unseen.
  const [wrong, setWrong] = useState(false);
  const [late, setLate] = useState(false);

  useFrameLoop(inView, (_, seconds) => {
    const t = time.current;
    t.now += seconds * 1000;
    if (t.now > t.nextSave) {
      t.nextSave = t.now + SAVE_EVERY_MS;
      addProfile(world.current, t.now, wrong);
    }
    stepRetention(world.current, t.now);
    if (canvas.current) picture.current(canvas.current, world.current, t.now);
    setLate(world.current.records.some((profile) => isOverdue(profile, t.now)));
  });

  return (
    <LabWindow id="lab-retention" {...labs.retention} className="lg:col-span-2">
      <div ref={ref} className="relative h-[460px] overflow-hidden rounded-control border border-panel-border bg-canvas sm:h-[360px]">
        <canvas
          ref={canvas}
          className="absolute inset-0 h-full w-full"
          role="img"
          aria-label="Records in three global tables reach their end date. A trigger starts a Lambda function, and it deletes the files of that customer in three stores."
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          className="btn-primary !px-4 !py-2"
          onClick={() => {
            for (let i = 0; i < BURST; i++) addProfile(world.current, time.current.now, wrong);
            noteEvent("saved data with an end date");
          }}
        >
          Save {BURST} customers
        </button>
        <button
          className="btn-secondary !px-4 !py-2"
          onClick={() => {
            if (wrong) repairDates(world.current);
            noteEvent(wrong ? "fixed the end dates" : "replayed the end date bug");
            setWrong(!wrong);
          }}
        >
          {wrong ? "Fix the end dates" : "Replay the end date bug"}
        </button>
      </div>
      <p className="mt-4 max-w-2xl text-sm text-ink-muted" role="status">
        {wrong
          ? late
            ? "Red data should be gone, but its saved end date is wrong, so no trigger ever fires. I corrected a defect like this one. Fix the dates and watch."
            : "New customers now get a wrong end date. Nothing looks broken yet. Wait a few seconds."
          : "Each bar is the time a customer's data has left. At zero, the trigger fires and Lambda deletes the files in every store."}
      </p>
    </LabWindow>
  );
}
