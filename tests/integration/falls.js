import { race, tick, split } from "../../public/sim.js";
import assert from "node:assert/strict";
export function setup(state) {
  const g = race("solo", 1, 2400);
  g.t = 2;
  g.riders.length = 1;
  Object.assign(
    g.riders[0],
    { s: 563.95, x: 10, v: 22, pick: 25, tier: 3, stagger: 0.4 },
    state
  );
  return g;
}
export function falls() {
  const rows = [];
  for (const speed of [12, 22, 30, 36, 40])
    for (const side of [-1, 1])
      for (const phase of [0.05, 0.4, 0.85])
        for (const type of ["front", "side", "slide", "over", "miss"]) {
          const s =
            type === "side" || type === "slide"
              ? 580
              : 564 - (speed * phase) / 60;
          const state = {
            s,
            x:
              split(s) +
              side *
                { front: 1, over: 1, miss: 6, side: 5.35, slide: 5.35 }[type],
            v: speed,
            dx: -side * (type === "slide" ? 3 : 10),
            h: type === "over" ? 3 : 0,
          };
          const g = setup(state),
            r = g.riders[0];
          tick(g, [4]);
          const hard = type === "front" || type === "side";
          assert.equal(!!r.crash, hard, JSON.stringify({ type, state }));
          if (hard) {
            assert.equal(r.wreck.length, 2);
            assert.equal(r.stagger, 0);
            assert.equal(r.dx, 0);
            assert.equal(r.v, 0);
            assert.equal(r.tier, 2);
            const [p, b] = r.wreck;
            assert.equal(p.kind, type);
            assert(
              type === "front"
                ? p.v === 0 && b.v === 0
                : p.dx * side > 0 && p.rollAxis * side > 0
            );
            const path = [];
            for (let n = 0; n < 100; n++) {
              tick(g, [4]);
              if (r.crash) {
                assert.equal(r.v, 0);
                for (const a of r.wreck)
                  assert([a.s, a.x, a.y, a.angle].every(Number.isFinite));
                if (type === "front") assert(p.s < 564 && b.s < 564);
                if (n % 5 === 0)
                  path.push([
                    n,
                    p.s,
                    p.x,
                    p.y,
                    p.angle,
                    b.s,
                    b.x,
                    b.y,
                    b.angle,
                  ]);
              }
            }
            assert(!r.crash && r.v > 0 && !r.wreck.length);
            for (const event of ["wall", "recover"])
              assert.equal(g.events.filter((e) => e[2] === event).length, 1);
            rows.push({ type, state, spin: p.spin, path });
          } else {
            assert(!r.wreck.length);
            rows.push({ type, state });
          }
        }
  assert(
    new Set(rows.filter((r) => r.type === "front").map((r) => r.spin)).size >= 4
  );
  return rows;
}
