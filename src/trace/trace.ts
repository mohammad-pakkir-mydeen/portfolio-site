/** What this visitor looked at, kept in memory only. Nothing is stored or sent. */
export interface Span {
  section: string;
  start: number;
  end: number;
}
export interface TraceEvent {
  text: string;
  at: number;
}

export class Trace {
  readonly id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  readonly spans: Span[] = [];
  readonly events: TraceEvent[] = [];
  private current: string | null = null;
  private since = 0;

  /** The visitor is now reading this section. Null while the tab is hidden. */
  enter(section: string | null, now: number) {
    if (section === this.current) return;
    if (this.current && now - this.since >= 300) {
      // Shorter looks are only scrolling past.
      this.spans.push({ section: this.current, start: this.since, end: now });
    }
    this.current = section;
    this.since = now;
  }

  event(text: string, now: number) {
    // Repeated clicks on the same thing are one event.
    if (this.events.at(-1)?.text !== text) this.events.push({ text, at: now });
  }

  /** All looks so far, the open one included. */
  allSpans(now: number): Span[] {
    return this.current ? [...this.spans, { section: this.current, start: this.since, end: now }] : [...this.spans];
  }
}

export const visit = new Trace();
export const noteEvent = (text: string) => visit.event(text, performance.now());
