import type { CSSProperties } from "react";

/** Words that light up one after the other while they scroll into view. The effect is in index.css. */
export default function LitText({ children }: { children: string }) {
  return (
    <>
      {children.split(" ").map((word, i) => (
        <span key={i} className="lit-word" style={{ "--i": i } as CSSProperties}>
          {word}{" "}
        </span>
      ))}
    </>
  );
}
