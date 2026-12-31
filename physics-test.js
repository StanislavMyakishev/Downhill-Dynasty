import { race, tick } from "./public/sim.js";
import assert from "node:assert/strict";
function jump(v, charge, lean = 0) {
  const g = race(),
    r = g.riders[0];
  g.t = 1;
  r.s = 49.95;
  r.v = v;
  r.charge = charge;
  r.key = charge ? 16 : 0;
  tick(g, [4]);
  let peak = r.h;
  for (let i = 0; i < 240 && r.h; i++) {
    tick(g, [4 | lean]);
    peak = Math.max(peak, r.h);
  }
  console.log({ peak, v: r.v, crash: r.crash });
  return { peak, r };
}
assert(jump(22, 1).peak > jump(22, 0).peak);
assert(jump(22, 0).peak > jump(12, 0).peak);
assert(jump(22, 1, 512).r.crash);
import { split } from "./public/sim.js";
for (const side of [-1, 1]) {
  const g = race(),
    r = g.riders[0];
  g.t = 1;
  r.s = 430;
  r.v = 22;
  r.pick = 5;
  r.zone = 1;
  for (let n = 0; n < 1000 && r.s < 655; n++) {
    const e = side * split(r.s) - r.x;
    tick(g, [4 | (e > 0.4 ? 2 : e < -0.4 ? 1 : 0)]);
    assert.equal(r.crash, 0, "route " + side + " at " + r.s);
  }
  assert(r.s >= 655);
}
import "./wall-test.js";
{
  let g = race("coop", 4);
  g.t = 2;
  g.riders
    .slice(0, 4)
    .forEach((a, i) =>
      Object.assign(a, { s: 100 - i * 2, v: 22, x: i === 3 ? 5 : 0 })
    );
  tick(g, [128, 4, 4, 4]);
  for (let i = 0; i < 22; i++) tick(g, [4, 4, 4, 4]);
  assert.deepEqual(
    g.riders.slice(0, 4).map((r) => !!r.crash),
    [true, false, false, false]
  );
}
function combo(hold) {
  let g = race(),
    r = g.riders[0];
  g.t = 1;
  r.h = 4;
  r.vy = 9;
  r.v = 19;
  r.s = 110;
  for (let n = 0; n < 150 && r.h; n++)
    tick(g, [n < 48 ? 2048 << Math.floor(n / 12) : hold ? 16384 : 0]);
  return r;
}
assert.equal(combo(false).bank, (850 + 4 * 3 * 2)*2.5);
assert(combo(true).crash && !combo(true).pending);
for (const side of [-1, 1])
  for (const tier of [1, 2, 3, 4, 5]) {
    const g = race("race", 2);
    g.riders.length = 2;
    g.t = 2;
    const [a, b] = g.riders;
    a.s = 110;
    b.s = tier === 5 ? 120 : 110;
    a.x = 0;
    b.x = side * 1.3;
    a.pick = b.pick = 1;
    a.tier = tier;
    tick(g, [32 | (side < 0 ? 1 : 2), 0]);
    if (tier === 5) {
      assert.equal(g.shots.length, 1);
      for (let n = 0; n < 54; n++) tick(g, [0, side < 0 ? 1 : 2]);
      assert.equal(a.score, 0);
    } else {
      assert(!b.crash);
      for (let n = 0; n < 15; n++) tick(g, []);
      assert(
        (tier === 4
          ? b.crash
          : tier === 3
          ? b.crash || b.stagger
          : b.stagger) && a.tier === tier + 1
      );
    }
  }
for (const mode of ["coop", "race"]) {
  let g = race(mode, 2);
  g.riders.length = 2;
  g.t = 1;
  tick(g, [32, 32]);
  for (let n = 0; n < 15; n++) tick(g, []);
  assert(g.riders.every((r) => !!r.stagger === (mode === "race")));
}
for (const side of [-1, 1])
  for (const cadence of [0, 1.5, 3, 4.5])
    for (const variant of [
      "near",
      "miss",
      "cross",
      "reset",
      "air",
      "coop",
      "opposite deck",
    ]) {
      const g = race(variant === "coop" ? "coop" : "race", 2);
      g.t = 2;
      g.riders.length = 2;
      const [a, b] = g.riders;
      for (const r of g.riders)
        Object.assign(r, {
          s: 110,
          x: 0,
          v: 15,
          cadence,
          tier: 2,
          pick: 1,
          h: variant === "air" ? 1 : 0,
        });
      b.x = side * (variant === "miss" ? 1.55 : 1.16);
      if (variant === "opposite deck") {
        a.s = b.s = 540;
        a.x = split(540) + side * 3.4;
        b.x = a.x + side * 1.16;
      }
      tick(g, [32, 0]);
      if (variant === "cross") b.x = -b.x;
      for (let n = 0; n < 28; n++)
        tick(g, [variant === "reset" && n === 2 ? 128 : 0, 0]);
      const hits = g.events.filter((e) => e[2] === "hit");
      assert.equal(
        hits.length,
        Number(variant === "near" || variant === "air"),
        variant + " " + side
      );
      if (hits.length) assert(hits[0][4] - 2 >= 0.15);
      assert.equal(a.arm, 0);
    }
console.log("56 kick configurations passed");
