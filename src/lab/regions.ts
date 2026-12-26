/** Copies of one record in several regions. Changes travel, and the newest change wins everywhere. */
export interface Version {
  value: string | null; // null: deleted
  time: number;
  region: number;
}

export interface Message {
  from: number;
  to: number;
  version: Version;
  sentAt: number;
  arrivesAt: number;
}

export interface World {
  copies: (Version | null)[];
  cutOff: boolean[];
  messages: Message[];
}

export const TRAVEL_MS = 1400;

export const createWorld = (regions: number): World => ({
  copies: Array(regions).fill(null),
  cutOff: Array(regions).fill(false),
  messages: [],
});

/** Newer time wins. The region number settles a tie, so every copy decides the same. */
export function isNewer(a: Version, b: Version | null): boolean {
  if (!b) return true;
  return a.time !== b.time ? a.time > b.time : a.region > b.region;
}

function send(world: World, from: number, to: number, now: number) {
  const version = world.copies[from];
  if (!version || world.cutOff[from] || world.cutOff[to]) return;
  world.messages.push({ from, to, version, sentAt: now, arrivesAt: now + TRAVEL_MS });
}

const others = (world: World, region: number) =>
  world.copies.map((_, i) => i).filter((i) => i !== region);

export function write(world: World, region: number, value: string | null, now: number) {
  world.copies[region] = { value, time: now, region };
  for (const to of others(world, region)) send(world, region, to, now);
}

export function setCutOff(world: World, region: number, cutOff: boolean, now: number) {
  world.cutOff[region] = cutOff;
  if (cutOff) {
    world.messages = world.messages.filter((m) => m.from !== region && m.to !== region);
    return;
  }
  // The link is back: both sides send what the other may have missed.
  for (const other of others(world, region)) {
    send(world, region, other, now);
    send(world, other, region, now);
  }
}

export function deliver(world: World, now: number) {
  const arrived = world.messages.filter((m) => m.arrivesAt <= now);
  if (!arrived.length) return;
  world.messages = world.messages.filter((m) => m.arrivesAt > now);
  for (const { to, version } of arrived) {
    if (isNewer(version, world.copies[to])) world.copies[to] = version;
  }
}

export const inAgreement = (world: World) =>
  world.copies.every(
    (copy) => copy?.time === world.copies[0]?.time && copy?.region === world.copies[0]?.region
  );
