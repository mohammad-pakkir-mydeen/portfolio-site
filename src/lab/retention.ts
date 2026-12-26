/** Data with an end date: the record expires, that triggers a job, and the job deletes the files. */
export interface Profile {
  id: number;
  table: number;
  /** The place of its files in each store. */
  slot: number;
  createdAt: number;
  /** When the data must be gone. */
  dueAt: number;
  /** What the table was told. The same as `dueAt`, unless the end date is wrong. */
  expiresAt: number;
}

export interface RetentionWorld {
  nextId: number;
  records: Profile[];
  /** Changes on their way from a table to the function. */
  triggers: { profile: Profile; arrivesAt: number }[];
  jobs: { profile: Profile; filesLeft: number; nextAt: number }[];
  deletedFiles: number;
}

export const TABLES = 3;
export const ROWS = 6; // Records per table
export const STORES = ["photos", "messages", "history"];
export const SLOTS = 30;
export const KEEP_MS = 7000;
export const TRIGGER_MS = 1300;
export const DELETE_MS = 420;
const WRONG_BY_MS = 600000;
const GRACE_MS = 1200;

export const createRetention = (): RetentionWorld => ({ nextId: 1, records: [], triggers: [], jobs: [], deletedFiles: 0 });

/** Saves a customer in the table with the most space. Returns false when everything is full. */
export function addProfile(world: RetentionWorld, now: number, wrongDate = false): boolean {
  const sizes = Array.from({ length: TABLES }, (_, table) => world.records.filter((item) => item.table === table).length);
  const table = sizes.indexOf(Math.min(...sizes));
  const live = [...world.records, ...world.triggers.map((item) => item.profile), ...world.jobs.map((job) => job.profile)];
  const slot = Array.from({ length: SLOTS }, (_, i) => i).find((i) => live.every((item) => item.slot !== i));
  if (sizes[table] >= ROWS || slot === undefined) return false;
  const dueAt = now + KEEP_MS;
  world.records.push({ id: world.nextId++, table, slot, createdAt: now, dueAt, expiresAt: wrongDate ? dueAt + WRONG_BY_MS : dueAt });
  return true;
}

/** Corrects the end date of every record that has a wrong one. */
export function repairDates(world: RetentionWorld) {
  for (const profile of world.records) profile.expiresAt = profile.dueAt;
}

export const isOverdue = (profile: Profile, now: number) => now > profile.dueAt + GRACE_MS;

export function stepRetention(world: RetentionWorld, now: number) {
  for (const profile of world.records.filter((item) => item.expiresAt <= now)) {
    // Records that expire together leave one after the other, so each one can be seen.
    const last = Math.max(now, ...world.triggers.map((item) => item.arrivesAt - TRIGGER_MS + 110));
    world.triggers.push({ profile, arrivesAt: last + TRIGGER_MS });
  }
  world.records = world.records.filter((item) => item.expiresAt > now);

  for (const { profile } of world.triggers.filter((item) => item.arrivesAt <= now)) {
    world.jobs.push({ profile, filesLeft: STORES.length, nextAt: now + DELETE_MS });
  }
  world.triggers = world.triggers.filter((item) => item.arrivesAt > now);

  for (const job of world.jobs) {
    if (job.nextAt > now) continue;
    job.filesLeft--;
    job.nextAt = now + DELETE_MS;
    world.deletedFiles++;
  }
  world.jobs = world.jobs.filter((job) => job.filesLeft > 0);
}
