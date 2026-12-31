import { race, tick, slope } from "./public/sim.js";
import assert from "node:assert/strict";
for (const end of [750, 2400])
  for (const miss of [false, true]) {
    const g = race("solo", 1, end);
    g.t = 2;
    g.riders.length = 1;
    const r = g.riders[0];
    Object.assign(r, {
      s: end - 0.05,
      h: 2.6,
      vy: 1,
      v: 19,
      pending: 400,
      trick: miss ? 2 : 0.25,
      pick: 40,
    });
    tick(g, [4]);
    const time = r.finish;
    assert(time && !g.done && r.h > 0 && !r.score);
    for (let n = 0; n < 360; n++) {
      tick(g, [4]);
      assert.equal(r.finish, time);
    }
    assert(g.done && r.roll > 1 && r.settled > 0 && r.missed === miss);
    assert.equal(r.score, miss ? 0 : 400);
  }
for (const reverse of [false, true]) {
  const g = race("race", 10);
  g.t = 2;
  g.riders.forEach((r, i) =>
    Object.assign(r, {
      s: 100,
      x: (reverse ? -1 : 1) * (i - 4.5) * 0.8,
      v: 22,
      pick: 1,
    })
  );
  Object.assign(g.riders[4], {
    aim: 5,
    side: reverse ? -1 : 1,
    attack: 4,
    arm: 0.29,
  });
  for (let n = 0; n < 40; n++) tick(g, Array(10).fill(4));
  const down = g.riders.filter((r) => r.crash).map((r) => r.i);
  assert.deepEqual(down, [5, 6]);
}
for (const v of [3, 22]) {
  const g = race("race", 2);
  g.riders.length = 2;
  g.t = 2;
  const [a, b] = g.riders;
  Object.assign(a, {
    s: 101,
    x: 0,
    crash: 1,
    wreck: [
      {
        s: 101,
        x: 0,
        y: slope(100) + 0.85,
        dy: 0,
        v: 0,
        dx: 0,
        spin: 0,
        angle: 0,
      },
    ],
  });
  Object.assign(b, { s: 100, v, x: 0 });
  tick(g, [0, 4]);
  assert.equal(!!b.crash, v === 22);
}
for (const h of [0, 2]) {
  const g = race("solo", 1, 2400);
  g.t = 2;
  const r = g.riders[0];
  Object.assign(r, { s: 1320, x: 5.8, h, v: 15 });
  tick(g, [4]);
  assert.equal(!!r.burn, !h);
}
console.log("Finish, impact, pack and lava checks passed");

// High launch with boost. The camera must have dry terrain for the entire coast.
for (const end of [750, 2400]) {
  const g = race("solo", 1, end);
  g.t = 2;
  g.riders.length = 1;
  const r = Object.assign(g.riders[0], {
    s: end - 0.01, pick: 40, h: 3, v: 36, vy: 9,
    trickCharge: 1500, pending: 1000, posesDone: 1,
  });
  tick(g, [4]);
  const time = r.finish;
  assert(time && !r.settled);
  for (let i = 0; i < 420; i++) {
    tick(g, [4]);
    assert.equal(r.finish, time);
    if (end === 2400) {
      assert(r.s + r.roll + 5 < 2600, "missing beach");
      assert(slope(r.s + r.roll) > slope(2470) - 1.65, "submerged beach");
    }
  }
  assert(r.settled && !r.v);
  assert.equal(r.score, 1000);
  assert.equal(r.trickCharge, 1800);
}
