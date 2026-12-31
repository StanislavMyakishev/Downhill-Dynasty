import { race, tick, grade } from "../../public/sim.js";
import assert from "node:assert/strict";
function bike(state) {
  const g = race();
  g.t = 2;
  g.riders.length = 1;
  Object.assign(g.riders[0], { s: 110, x: 0, v: 16, pick: 1 }, state);
  return g;
}
function ride(k, state = {}, count = 30) {
  const g = bike(state);
  for (let i = 0; i < count; i++) tick(g, [k]);
  return g.riders[0];
}
function launch(v, charged, lean = 0) {
  const g = bike({
    s: 49.95,
    v,
    pick: 0,
    charge: charged ? 1 : 0,
    key: charged ? 16 : 0,
  });
  const r = g.riders[0];
  tick(g, [4]);
  let peak = 0,
    steps = 0;
  assert(g.events.some((e) => e[2] === "jump"));
  while (r.h > 0 && steps++ < 200) {
    peak = Math.max(peak, r.h);
    tick(g, [4 | lean]);
  }
  assert(peak > 0 && steps < 200);
  assert(g.events.some((e) => e[2] === (lean ? "bail" : "land")));
  return { peak, steps, crash: !!r.crash };
}
export function physics() {
  const steady = ride(4),
    coast = ride(0),
    brake = ride(8);
  assert(steady.v > coast.v && coast.v > brake.v);
  assert(ride(1).x < coast.x && ride(2).x > coast.x, "steering direction");
  for (const direction of [1, 2]) {
    const g = bike({});
    for (let n = 0; n < 8; n++) tick(g, [direction]);
    const lateral = g.riders[0].dx;
    tick(g, [0]);
    assert(Math.abs(g.riders[0].dx) < Math.abs(lateral), "release steering");
    for (let n = 0; n < 10; n++) tick(g, [3 - direction]);
    assert(g.riders[0].dx * lateral < 0, "reverse steering");
  }
  const shoulder = ride(4, { x: 6.24, dx: 3 }, 1);
  assert(shoulder.dx < 0 && shoulder.v < ride(4, {}, 1).v);
  const steep = ride(4, { s: 150, pick: 2 }, 1),
    flat = ride(4, {}, 1);
  assert(grade(150) < grade(110) && steep.v > flat.v);
  const jumps = [
    launch(12, false),
    launch(22, false),
    launch(22, true),
    launch(22, true, 512),
  ];
  assert(
    jumps[0].peak < jumps[1].peak &&
      jumps[1].peak < jumps[2].peak &&
      jumps[3].crash,
  );
  // Same speed, grade and vertical velocity on the last airborne tick.
  const landing = [0, -0.8, 0.8].map((weight) => {
    const r = ride(4, { weight, h: 0.01, vy: -9, pending: 200 }, 1);
    assert(r.land > 0 && !r.crash && r.score === 200 && !r.pending);
    return r.v;
  });
  assert(landing[0] > Math.max(...landing.slice(1)), "landing penalty");
  return { pedal: steady.v, coast: coast.v, brake: brake.v, landing, jumps };
}
