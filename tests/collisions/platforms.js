import assert from "node:assert/strict";
import {
  race,
  tick,
  split,
  deck,
  curve,
  trackLimit,
} from "../../public/sim.js";

// Specify the inward speed after this step's steering response, relative to
// the moving edge. The starting lateral velocity is not the impact velocity.
function strike(s, width, side, closing, weight) {
  const g = race();
  g.riders.length = 1;
  g.t = 10;
  const r = g.riders[0],
    bend = curve(s + 4) - 2 * curve(s) + curve(s - 4);
  const dx = (-side * closing + (bend * 105 * 7) / 60 / 16) / (1 - 7 / 60);
  Object.assign(r, {
    s,
    x: split(s) + side * (width + 0.35),
    dx,
    v: 18,
    weight,
    pick: 8,
  });
  tick(g, [4]);
  const threshold = 5.5 - 1.1 * Math.abs(r.weight);
  assert.equal(
    !!r.crash,
    closing > threshold + 1e-8,
    "impact at " + [s, side, closing, threshold],
  );
  assert(!deck(r.s, r.x));
  if (!r.crash) assert(r.v > 16 && Math.abs(r.dx) < 1e-6);
  return r.crash > 0;
}
export function contacts() {
  let total = 0,
    falls = 0;
  for (const [s, w] of [
    [540, 4],
    [580, 5],
  ])
    for (const side of [-1, 1])
      for (const weight of [0, 0.6, -0.6]) {
        const threshold = 5.5 - 1.1 * Math.abs((weight * 5) / 6);
        for (const d of [-0.01, 0, 0.01]) {
          falls += Number(strike(s, w, side, threshold + d, weight));
          total++;
        }
      }
  // Independently sample the swept footprint against the measured 564 m face.
  // At this face the lower line is 2.4 m below the horizontal deck.
  let corners = 0;
  for (const side of [-1, 1])
    for (const phase of [0.05, 0.5, 0.95])
      for (const speed of [22, 30, 36])
        for (const [offset, height] of [
          [-0.36, 0],
          [0.5, 0],
          [-0.36, 3],
          [0.03, 0],
        ]) {
          const g = race();
          g.riders.length = 1;
          g.t = 12;
          const r = g.riders[0],
            s = 564 - (phase * speed) / 60;
          const x = split(s) + side * (5.34 + offset);
          Object.assign(r, {
            s,
            x,
            dx: -side * 9,
            h: height,
            v: speed,
            boost: 1,
            pick: 9,
          });
          // Predict the free end with a parallel high path for constant-height clearance.
          const projected = structuredClone(g),
            ghost = projected.riders[0];
          ghost.h = 3;
          tick(projected, [4]);
          tick(g, [4]);
          assert(ghost.s >= 564, "fixture never crossed front");
          // Airborne steering differs, so check the unambiguous approach lines only.
          const crossed = Array.from({ length: 101 }, (_, i) => i / 100).some(
            (t) => {
              const d = s + (ghost.s - s) * t;
              return (
                d >= 564 && Math.abs(x + (ghost.x - x) * t - split(d)) < 5.34
              );
            },
          );
          assert.equal(
            !!r.crash,
            crossed && height < 2.4,
            "corner crossing " + [side, phase, speed, offset, height],
          );
          corners++;
        }
  // Let the occupied lane resolve in real simulation time.
  const g = race("race", 2);
  g.riders.length = 2;
  g.t = 10;
  const [r, b] = g.riders;
  Object.assign(r, { s: 563.95, x: 9, v: 12, pick: 9 });
  tick(g, [4, 4]);
  assert(r.crash);
  for (let n = 0; n < 90 && r.crash; n++) {
    Object.assign(b, { s: 563, x: split(563) - 6, v: 0, dx: 0, pick: 9 });
    tick(g, [4, 0]);
  }
  assert(!r.crash && Math.hypot(b.s - r.s, b.x - r.x) > 2.5 && !deck(r.s, r.x));
  assert.equal(
    g.events.filter((e) => e[1] === 0 && e[2] === "recover").length,
    1,
  );
  const neutral = structuredClone(g);
  tick(neutral, [4, 0]);
  tick(g, [5, 0]);
  assert(r.dx < neutral.riders[0].dx && Math.abs(r.x) <= trackLimit(r.s));
  return { total, falls, corners, recovery: [r.s, r.x] };
}
