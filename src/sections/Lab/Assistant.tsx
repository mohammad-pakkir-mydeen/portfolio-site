import { Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { labs } from "../../content";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { orders, questions, WITHOUT_TOOLS, type Answer } from "../../lab/assistant";
import { noteEvent } from "../../trace/trace";
import LabWindow from "./LabWindow";

const STEP_MS = 850;

export default function Assistant() {
  const reduced = useReducedMotion();
  const [tools, setTools] = useState(true);
  const [asked, setAsked] = useState<{ text: string; answer: Answer } | null>(null);
  const [shown, setShown] = useState(0);
  const steps = asked?.answer.steps ?? [];
  const done = asked !== null && shown > steps.length;

  useEffect(() => {
    if (!asked || done) return;
    const timer = setTimeout(() => setShown((n) => n + 1), reduced ? 0 : STEP_MS);
    return () => clearTimeout(timer);
  }, [asked, done, shown, reduced]);

  return (
    <LabWindow id="lab-assistant" {...labs.assistant}>
      <div className="flex flex-wrap gap-2">
        {questions.map((question) => (
          <button
            key={question.text}
            className={`rounded-control border px-3.5 py-2 text-left text-sm transition-colors ${
              asked?.text === question.text ? "border-accent text-ink" : "border-panel-border text-ink-muted hover:border-accent hover:text-ink"
            }`}
            onClick={() => {
              setAsked({ text: question.text, answer: tools ? question.answer() : { steps: [], text: WITHOUT_TOOLS } });
              setShown(0);
              noteEvent("asked the assistant");
            }}
          >
            {question.text}
          </button>
        ))}
      </div>
      <div className="mt-4 min-h-[13rem] rounded-control border border-panel-border bg-canvas p-4 text-sm" role="status">
        {!asked && <p className="text-ink-faint">Pick a question. The assistant decides which tools it needs.</p>}
        {asked && <p className="text-ink">{asked.text}</p>}
        {steps.slice(0, shown).map((step) => (
          <div key={step.call} className="mt-3 animate-pop border-l-2 border-accent-cyan pl-3 font-mono text-xs leading-relaxed">
            <p className="flex items-start gap-2 text-accent-cyan">
              <Wrench size={13} className="mt-0.5 shrink-0" />
              <span className="min-w-0 break-words">{step.call}</span>
            </p>
            <p className="break-words text-ink-muted">{step.result}</p>
          </div>
        ))}
        {asked && !done && <p className="mt-3 animate-pulse-soft font-mono text-xs text-ink-faint">thinking</p>}
        {done && <p className={`mt-4 animate-pop text-base ${tools ? "text-good" : "text-alarm"}`}>{asked.answer.text}</p>}
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
        <input
          type="checkbox"
          checked={tools}
          onChange={(event) => {
            setTools(event.target.checked);
            setAsked(null);
          }}
          className="h-4 w-4 accent-[oklch(var(--accent))]"
        />
        The assistant may use tools
      </label>
      <p className="mt-auto pt-4 text-xs leading-relaxed text-ink-faint">
        The tools really run on a table of {orders.length} made-up orders. The model is scripted here, so it costs nothing and
        sends nothing.
      </p>
    </LabWindow>
  );
}
