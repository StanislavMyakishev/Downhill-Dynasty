import { race, tick, trackLimit, elapsed } from "./public/sim.js";
import assert from "node:assert/strict";
for (const control of [0, 4, 5, 6, "center"]) {
  const g = race("solo", 1, 2400),
    r = g.riders[0];
  // Isolate trail geometry from opponents, tested separately in physics-test.
  g.riders.length = 1;
  let warning = 0,
    stagger = 0;
  for (let n = 0; n < 33000 && !g.done; n++) {
    const start = r.s,
      seq = g.seq;
    tick(g, [
      control === "center" ? 4 | (r.x > 1 ? 1 : r.x < -1 ? 2 : 0) : control,
    ]);
    assert.ok(
      r.s >= start && Math.abs(r.x) <= trackLimit(r.s) + 0.01,
      "outside trail at " + r.s
    );
    if (r.crash)
      assert(
        r.burn > 0 && r.s >= 1210 && r.s < 1550,
        "unexpected crash at " + r.s
      );
    for (let [id, i, event, target, t] of g.events)
      if (id > seq && target === 0) {
        if (event === "incoming") warning = t;
        if (event === "graze") {
          assert.ok(warning && t - warning >= 0.85 && t - stagger > 5);
          stagger = t;
        }
      }
  }
  assert.ok(g.done && r.finish);
  const snapshot = JSON.stringify(g);
  for (let i = 0; i < 600; i++) tick(g, [4]);
  assert.equal(JSON.stringify(g), snapshot);
  console.log("full run", control, "finish", r.finish.toFixed(2));
}
const g = race("coop", 2, 750),
  [r, a] = g.riders;
g.t = 12;
r.s = 749.99;
r.v = 22;
tick(g, [4, 4]);
const frozen = elapsed(g, r);
for (let i = 0; i < 180; i++) tick(g, [4, 4]);
assert.equal(elapsed(g, r), frozen);
assert.equal(r.v, 0);
assert.ok(elapsed(g, a) > frozen);
a.s = 750;
tick(g, []);
assert.ok(g.bonus);
assert.equal(elapsed(race(), race().riders[0]), 0);
console.log("individual and final timers passed");
// A locked throw can be dodged, and the same throw never knocks the rider down.
for (const dodge of [false, true]) {
  const game = race(),
    self = game.riders[0];
  game.t = 2;
  game.riders.slice(1).forEach((a) => (a.s = 80));
  game.shots.push({ from: 2, to: 0, x: self.x, at: 2, end: 2.86 });
  for (let n = 0; n < 53; n++) tick(game, [dodge ? 2 : 0]);
  assert.equal(!!self.stagger, !dodge);
  assert.equal(self.crash, 0);
}
