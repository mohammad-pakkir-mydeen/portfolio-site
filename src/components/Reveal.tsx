import type { CSSProperties, ReactNode } from "react";
import { useInView } from "../hooks/useInView";

/** Its content rises into place when it is scrolled into view. The effect is in index.css. */
export default function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0, rootMargin: "0px 0px -60px 0px", once: true });
  return (
    <div ref={ref} className={`reveal ${className}`} data-seen={inView || undefined} style={{ "--delay": `${delay}s` } as CSSProperties}>
      {children}
    </div>
  );
}
