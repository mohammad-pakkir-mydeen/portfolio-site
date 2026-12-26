/** One try to write a batch. `hung` tries never end by themselves. */
export interface Attempt {
  start: number;
  end: number; // Infinity while nothing stops it
  outcome: "ok" | "timeout" | "hung";
}

export interface RetryOptions {
  /** Chance from 0 to 1 that a try hangs. */
  hangChance: number;
  /** null: wait forever. */
  timeoutMs: number | null;
  maxAttempts: number;
  random?: () => number;
}

export const WRITE_MS = 600;
const FIRST_WAIT_MS = 250;

/** Works out the whole story of a job: tries, and waits that double and vary a little. */
export function runJob({ hangChance, timeoutMs, maxAttempts, random = Math.random }: RetryOptions): Attempt[] {
  const attempts: Attempt[] = [];
  let start = 0;
  for (let i = 0; i < maxAttempts; i++) {
    if (random() >= hangChance) {
      attempts.push({ start, end: start + WRITE_MS, outcome: "ok" });
      return attempts;
    }
    if (timeoutMs === null) {
      attempts.push({ start, end: Infinity, outcome: "hung" });
      return attempts;
    }
    const end = start + timeoutMs;
    attempts.push({ start, end, outcome: "timeout" });
    start = end + FIRST_WAIT_MS * 2 ** i * (0.75 + random() * 0.5);
  }
  return attempts;
}
