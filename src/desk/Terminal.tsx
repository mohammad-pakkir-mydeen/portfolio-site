import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import FloatingWindow from "./FloatingWindow";
import { commandNames, run, type Actions } from "./run";

const PROMPT = "guest@portfolio:~$";

export default function Terminal({ actions }: { actions: Actions }) {
  const [lines, setLines] = useState([{ input: "", output: "This is a real prompt. Type help, or try: environment ocean" }]);
  const [value, setValue] = useState("");
  const typed = useRef<string[]>([]);
  const cursor = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => input.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    const log = end.current?.parentElement;
    if (log) log.scrollTop = log.scrollHeight;
  }, [lines]);

  const submit = () => {
    const line = value.trim();
    setValue("");
    if (!line) return;
    typed.current.push(line);
    cursor.current = typed.current.length;
    if (line.toLowerCase() === "clear") return setLines([]);
    const output = run(line, actions);
    setLines((all) => [...all, { input: line, output }]);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter") submit();
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const next = cursor.current + (event.key === "ArrowUp" ? -1 : 1);
      cursor.current = Math.max(0, Math.min(typed.current.length, next));
      setValue(typed.current[cursor.current] ?? "");
    }
    if (event.key === "Tab" && value && !value.includes(" ")) {
      const match = commandNames.find((name) => name.startsWith(value.toLowerCase()));
      if (match) {
        event.preventDefault();
        setValue(`${match} `);
      }
    }
  };

  return (
    <FloatingWindow name="terminal" title="terminal" className="bottom-24 right-6 md:h-[380px] md:w-[600px]">
      <div
        className="flex-1 overflow-y-auto overscroll-contain bg-canvas p-4 font-mono text-[13px] leading-relaxed"
        onClick={() => !getSelection()?.toString() && input.current?.focus()}
      >
        <div role="log">
          {lines.map((line, i) => (
            <div key={i} className="mb-3">
              {line.input && (
                <p className="text-ink">
                  <span className="text-accent">{PROMPT}</span> {line.input}
                </p>
              )}
              <pre className="whitespace-pre-wrap break-words font-mono text-ink-muted">{line.output}</pre>
            </div>
          ))}
        </div>
        <label className="flex gap-2">
          <span className="shrink-0 text-accent">{PROMPT}</span>
          <input
            ref={input}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Command"
            autoCapitalize="off"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-ink caret-accent !outline-none max-md:text-base"
          />
        </label>
        <div ref={end} />
      </div>
    </FloatingWindow>
  );
}
