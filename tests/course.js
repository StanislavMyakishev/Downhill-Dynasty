import assert from "node:assert/strict";
import { summit, summitEvent, split, trackLimit, deck, grade, race, tick } from "../public/sim.js";

assert.equal(summit.id, "O01");
assert.deepEqual(summit.events.map(e => e.id), ["summit-short", "summit-full"]);
assert.equal(summitEvent().end, 750);
for (const end of [null, 0, -1, 749, 751, 2399, 2401, "750", NaN])
  assert.equal(summitEvent(end), undefined);
assert.equal(split(475), 0);
assert.equal(split(565), 10);
assert.equal(split(655), 0);
assert.equal(deck(564, split(564)), 2.4);
assert.equal(deck(564, -split(564)), 0);

function inspect(course) {
  const {start, end, offset} = course.fork;
  assert(start > 0 && end > start && offset > 0, "invalid fork");
  assert.equal(new Set(course.events.map(e => e.end)).size, course.events.length, "ambiguous finish");
  for (const event of course.events)
    assert(event.end > end && event.end <= course.sectorLength * course.sectors.length, "unreachable finish");
  for (const [a,b,w,h] of course.platforms)
    assert(a < b && b <= course.events[0].end && w > 0 && h > 0, "invalid platform");
}
inspect(summit);
for (const [change, failure] of [
  [{fork: {...summit.fork, end: 475}}, /invalid fork/],
  [{events: [...summit.events, summit.events[0]]}, /ambiguous finish/],
  [{events: [{end: 650}]}, /unreachable finish/],
  [{platforms: [[438, 498, 8, NaN]]}, /invalid platform/],
]) assert.throws(() => inspect({...summit, ...change}), failure);

for (const end of [750, 2400]) {
  const {end: line} = summitEvent(end);
  assert.equal(line, end);
  for (let s = 0; s <= line; s += 0.125) {
    for (const x of [-split(s), split(s)]) {
      assert(Math.abs(x) < trackLimit(s));
      assert(Number.isFinite(summit.curve(s) + summit.slope(s) + grade(s) + deck(s,x)));
    }
  }
  const g = race("solo", 1, line);
  for (let n = 0; n < 12000 && g.riders.some(r => !r.finish); n++) tick(g,[4]);
  assert.equal(g.riders.length, 10);
  for (const rider of g.riders) {
    assert(rider.finish > 0 && rider.finish < 200);
    assert.equal(rider.s, end);
  }
}
console.log("O01 course selection, surfaces and both ten-rider finishes passed");
