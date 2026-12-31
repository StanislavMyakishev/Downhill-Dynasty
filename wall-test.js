import { race, tick, deck, split, slope } from "./public/sim.js";
import assert from "node:assert/strict";
function setup(s, x, h = 0, dx = 0) {
  const g = race();
  g.t = 2;
  g.riders.length = 1;
  Object.assign(g.riders[0], { s, x, h, dx, v: 12, air: h ? 0.7 : 0 });
  return g;
}
for (const x of [3, 10]) {
  const g = setup(563.95, x, 0.3),
    r = g.riders[0];
  tick(g, [4]);
  console.log(
    "front",
    x,
    r.crash,
    r.resetS,
    r.wreck.map((p) => p.y - slope(p.s))
  );
  if (x === 3) {
    assert(!r.crash);
    continue;
  }
  assert(r.crash && r.wreck.length === 2);
  for (let n = 0; n < 84; n++) {
    for (const p of r.wreck) assert(p.s < 564 && p.y - slope(p.s) < 2.4);
    tick(g, [4]);
  }
  assert(!r.crash && !deck(r.s, r.x) && r.s <= 564);
  for (let n = 0; n < 100; n++) {
    tick(g, [4]);
    assert(!r.crash);
  }
}
for (const s of [480, 540, 580])
  for (const side of [-1, 1]) {
    const w = s === 480 ? 8 : s === 540 ? 4 : 5;
    const g = setup(
        s,
        (s === 480 ? 0 : split(s)) + side * (w + 0.02),
        0,
        -8 * side
      ),
      r = g.riders[0];
    tick(g, [4]);
    assert(!deck(r.s, r.x), "side " + s);
  }
for (const [x, h] of [
  [10, 3],
  [3, 0],
  [3, 0.3],
]) {
  const g = setup(563.95, x, h);
  tick(g, [4]);
  assert(!g.riders[0].crash);
}
const g = setup(563, 10),
  r = g.riders[0];
r.v = 22;
tick(g, [128]);
for (let i = 0; i < 60; i++) {
  tick(g, [4]);
  for (const p of r.wreck) assert(p.s < 564);
}
console.log("wall checks passed");
{
  const g = race("coop", 2),
    [r, b] = g.riders;
  g.t = 2;
  g.riders.length = 2;
  Object.assign(r, { s: 563.95, x: 9, v: 12 });
  tick(g, [4, 4]);
  assert(r.crash);
  r.crash = 0.01;
  Object.assign(b, { s: 563, x: split(563) - 6 });
  tick(g, [4, 4]);
  assert(!r.crash && Math.hypot(r.s - b.s, r.x - b.x) > 2.5 && !deck(r.s, r.x));
}
for (const [s, w] of [
  [540, 4],
  [580, 5],
])
  for (const side of [-1, 1]) {
    const into = side === 1 ? 1 : 2;
    for (const speed of [2, 8]) {
      const g = setup(s, split(s) + side * (w + 0.35), 0, -side * speed),
        r = g.riders[0];
      tick(g, [4 | into]);
      assert.equal(!!r.crash, speed === 8);
      if (r.crash) {
        assert(r.wreck.every((p) => p.dx * side > 0));
        for (let i = 0; i < 85; i++) tick(g, [4]);
        assert(!r.crash && !deck(r.s, r.x));
      } else {
        for (let i = 0; i < 20; i++) {
          tick(g, [4 | into]);
          assert(side * (r.x - split(r.s)) >= w + 0.339 && !r.crash);
        }
        assert(r.v > 10);
        for (let n = 0; n < 10; n++) tick(g, [4 | (side === 1 ? 2 : 1)]);
        assert(side * (r.x - split(r.s)) > w + 0.36);
      }
    }
  }
