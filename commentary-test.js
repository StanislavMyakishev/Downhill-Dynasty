import assert from "node:assert/strict";
import { commentator } from "./public/commentary.js";
import { race } from "./public/sim.js";

const g = race("solo", 1, 750);
const r = g.riders[0];
g.t = 10;
r.s = 115;
r.v = 20;
const c = commentator();
const step = (t, keys = 0, busy = false) => c.step(g, 0, keys, t, busy);
assert.equal(step(1), "quiet1");
assert.equal(step(3, 8), "brake");
r.s = 208;
assert.equal(step(5), "ramp");
c.event("jump", 6);
r.trick = 0.6;
assert.equal(step(6, 0, true), undefined);
assert.equal(step(6.3), "flip");
c.event("land", 7);
r.trick = 0;
assert.equal(step(7.5), "land2");
c.event("bail", 8);
assert.equal(step(8, 0, true), "crash");
r.s = 700;
assert.equal(step(11), "home");
r.s = 738;
assert.equal(step(13), undefined);
r.finish = 13;
c.event("win", 13);
assert.equal(step(13, 0, true), "victory");
assert.equal(step(16), undefined);
console.log(
  "Passed live commentary priority, terrain, tricks, idle and finish checks"
);
for (const k of ["wall", "reset"]) {
  const check = commentator();
  r.finish = 0;
  g.done = false;
  r.crash = 1;
  check.event(k, 100);
  assert.equal(check.step(g, 0, 0, 100, true), "crash");
}
