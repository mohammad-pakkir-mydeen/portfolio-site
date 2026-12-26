import assert from "node:assert/strict";
import { test } from "node:test";
import { orders, questions } from "../src/lab/assistant.ts";
import { addProfile, createRetention, isOverdue, KEEP_MS, repairDates, ROWS, stepRetention, TABLES } from "../src/lab/retention.ts";

const runTo = (world, from, to) => {
  for (let now = from; now <= to; now += 50) stepRetention(world, now);
};

test("retention: nothing is deleted early, and everything after the end date", () => {
  const world = createRetention();
  addProfile(world, 0);
  runTo(world, 0, KEEP_MS - 50);
  assert.equal(world.records.length, 1);
  assert.equal(world.deletedFiles, 0);
  runTo(world, KEEP_MS, KEEP_MS + 4000);
  assert.deepEqual([world.records.length, world.triggers.length, world.jobs.length, world.deletedFiles], [0, 0, 0, 3]);
});

test("retention: a wrong end date keeps data too long, and the fix deletes it", () => {
  const world = createRetention();
  addProfile(world, 0, true);
  runTo(world, 0, KEEP_MS + 3000);
  assert.equal(world.deletedFiles, 0);
  assert.ok(isOverdue(world.records[0], KEEP_MS + 3000));
  repairDates(world);
  runTo(world, KEEP_MS + 3050, KEEP_MS + 7000);
  assert.equal(world.deletedFiles, 3);
});

test("retention: records spread over the tables, never share a place, and stop when full", () => {
  const world = createRetention();
  while (addProfile(world, 0));
  assert.equal(world.records.length, TABLES * ROWS);
  assert.equal(new Set(world.records.map((item) => item.slot)).size, TABLES * ROWS);
  runTo(world, 0, KEEP_MS + 9000);
  assert.equal(world.deletedFiles, TABLES * ROWS * 3);
});

test("assistant: the answers match the table", () => {
  const texts = questions.map((question) => question.answer().text);
  assert.match(texts[0], /^9150 is unpaid, in 2 orders/);
  assert.match(texts[1], /^John, with order 104 for 7300/);
  assert.match(texts[2], /^2 orders, from Asha and Meera/);
  assert.equal(orders.length, 5);
});
