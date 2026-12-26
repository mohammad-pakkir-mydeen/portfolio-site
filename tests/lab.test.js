import assert from "node:assert/strict";
import { test } from "node:test";
import { createSystem, deploy, grantedBy, isWaiting, moveRules, toggleGrant } from "../src/lab/access.ts";
import { createBucket, refill, SAFE_LOAD, take } from "../src/lab/bucket.ts";
import { createWorld, deliver, inAgreement, setCutOff, TRAVEL_MS, write } from "../src/lab/regions.ts";
import { runJob, WRITE_MS } from "../src/lab/retry.ts";

test("bucket: a burst passes until the tokens are gone, then recovers", () => {
  const bucket = { capacity: 5, tokens: 5, perSecond: 2 };
  assert.deepEqual(Array.from({ length: 7 }, () => take(bucket)), [true, true, true, true, true, false, false]);
  refill(bucket, 1);
  assert.deepEqual([take(bucket), take(bucket), take(bucket)], [true, true, false]);
});

test("bucket: never holds more than its size", () => {
  const bucket = { capacity: 5, tokens: 0, perSecond: 2 };
  refill(bucket, 100);
  assert.equal(bucket.tokens, 5);
});

test("bucket: on the page, no burst can overload the service", () => {
  const bucket = createBucket();
  const passed = [];
  for (let ms = 0; ms < 5000; ms += 10) {
    if (take(bucket)) passed.push(ms);
    refill(bucket, 0.01);
  }
  const busiest = Math.max(...passed.map((start) => passed.filter((ms) => ms >= start && ms < start + 1000).length));
  assert.ok(busiest <= SAFE_LOAD, `${busiest} in one second`);
});

test("regions: a write reaches the others only after the travel time", () => {
  const world = createWorld(3);
  write(world, 0, "a", 1000);
  deliver(world, 1000 + TRAVEL_MS - 1);
  assert.equal(world.copies[1], null);
  deliver(world, 1000 + TRAVEL_MS);
  assert.ok(inAgreement(world));
  assert.equal(world.copies[2].value, "a");
});

test("regions: after a cut, the newest change wins everywhere", () => {
  const world = createWorld(3);
  write(world, 0, "old", 0);
  deliver(world, 5000);
  setCutOff(world, 2, true, 5000);
  write(world, 2, "written while alone", 5100);
  write(world, 0, "newest", 5200);
  deliver(world, 9000);
  assert.equal(world.copies[2].value, "written while alone");
  setCutOff(world, 2, false, 10000);
  deliver(world, 20000);
  assert.ok(inAgreement(world));
  assert.equal(world.copies[2].value, "newest");
});

test("regions: a late old write does not bring back a deleted record", () => {
  const world = createWorld(2);
  write(world, 0, "data", 0);
  write(world, 1, null, 10);
  deliver(world, 5000);
  assert.deepEqual(world.copies.map((copy) => copy.value), [null, null]);
});

test("regions: writes at the same moment end the same way", () => {
  const world = createWorld(2);
  write(world, 0, "a", 0);
  write(world, 1, "b", 0);
  deliver(world, 5000);
  assert.deepEqual(world.copies.map((copy) => copy.value), ["b", "b"]);
});

test("retry: without a timeout a hung write never ends", () => {
  const [attempt] = runJob({ hangChance: 1, timeoutMs: null, maxAttempts: 5 });
  assert.equal(attempt.outcome, "hung");
  assert.equal(attempt.end, Infinity);
});

test("retry: a timeout frees the job and a later try succeeds", () => {
  const rolls = [0, 0.5, 0, 0.5, 0.9]; // hang, wait, hang, wait, ok
  const attempts = runJob({ hangChance: 0.5, timeoutMs: 1000, maxAttempts: 5, random: () => rolls.shift() });
  assert.deepEqual(attempts.map((a) => a.outcome), ["timeout", "timeout", "ok"]);
  assert.equal(attempts[1].start, 1250);
  assert.equal(attempts[2].start, 2750);
  assert.equal(attempts[2].end, 2750 + WRITE_MS);
});

test("retry: gives up after the last try", () => {
  assert.equal(runJob({ hangChance: 1, timeoutMs: 100, maxAttempts: 4 }).length, 4);
});

test("access: refused unless a role grants it", () => {
  const { live } = createSystem();
  assert.equal(grantedBy(live, "Viewer", "View orders"), "Viewer");
  assert.equal(grantedBy(live, "Viewer", "Refund an order"), null);
  for (const role of ["Viewer", "Support", "Manager"]) assert.equal(grantedBy(live, role, "Edit customer data"), null);
});

test("access: a role includes the lower ones, never the higher ones", () => {
  const { live } = createSystem();
  assert.equal(grantedBy(live, "Manager", "View orders"), "Viewer");
  assert.equal(grantedBy(live, "Support", "Export reports"), null);
});

test("access: with the central service a change works at once", () => {
  let system = toggleGrant(createSystem(), "Viewer", "Export reports");
  assert.equal(grantedBy(system.live, "Viewer", "Export reports"), "Viewer");
  system = toggleGrant(system, "Viewer", "Export reports");
  assert.equal(grantedBy(system.live, "Viewer", "Export reports"), null);
});

test("access: with rules in the code a change waits for a deploy", () => {
  let system = toggleGrant(moveRules(createSystem(), "code"), "Viewer", "Export reports");
  assert.equal(grantedBy(system.live, "Viewer", "Export reports"), null);
  assert.ok(isWaiting(system));
  const built = system.policy;
  system = toggleGrant(system, "Viewer", "Refund an order"); // Changed while the deploy runs.
  system = deploy(system, built);
  assert.equal(grantedBy(system.live, "Viewer", "Export reports"), "Viewer");
  assert.equal(grantedBy(system.live, "Viewer", "Refund an order"), null);
  assert.ok(isWaiting(system));
  assert.ok(!isWaiting(moveRules(system, "service")));
});
