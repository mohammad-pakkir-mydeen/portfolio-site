import assert from "node:assert/strict";
import { test } from "node:test";
import { Trace } from "../src/trace/trace.ts";

test("trace: records looks in order and keeps the last one open", () => {
  const trace = new Trace();
  trace.enter("home", 0);
  trace.enter("about", 2000);
  assert.deepEqual(trace.allSpans(5000), [
    { section: "home", start: 0, end: 2000 },
    { section: "about", start: 2000, end: 5000 },
  ]);
});

test("trace: scrolling past is not a look, and a hidden tab does not count", () => {
  const trace = new Trace();
  trace.enter("home", 0);
  trace.enter("about", 1000);
  trace.enter("lab", 1100);
  trace.enter(null, 3000);
  trace.enter("lab", 9000);
  assert.deepEqual(trace.allSpans(10000).map(({ section, start, end }) => [section, end - start]), [["home", 1000], ["lab", 1900], ["lab", 1000]]);
  assert.match(trace.id, /^[0-9a-f]{16}$/);
});
