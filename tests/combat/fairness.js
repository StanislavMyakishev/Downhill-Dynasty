import { tick, race } from "../../public/sim.js";
import { approach, input, encounter } from "../integration/approach.js";
import assert from "node:assert/strict";

// Preserve the rider's timers. Isolate range, other attackers and cooldown.
function eligible(state) {
  const g = structuredClone(state);
  g.riders.length = 2;
  g.shots = [];
  Object.assign(g.riders[0], { s: 200, x: 0, v: 15, pick: 3 });
  Object.assign(g.riders[1], {
    s: 185.99,
    x: 0,
    v: 20,
    cd: 0,
    tier: 5,
    ammo: 2,
    pick: 3,
    crash: 0,
  });
  tick(g, [4]);
  return g.shots.some((s) => s.to === 0);
}
export function fairness() {
  const log = {};
  for (const mode of ["late", "hit"]) {
    const g = approach(mode),
      r = g.riders[0];
    let hit;
    for (let n = 0; n < 365; n++) {
      tick(g, [input(mode, n)]);
      if (!hit && g.events.some((e) => e[2] === "graze" && e[3] === 0)) hit = n;
      if (hit === undefined) continue;
      const frame = n - hit + 1;
      if ([269, 299, 300, 301].includes(frame)) {
        assert(!r.crash);
        const target = eligible(g);
        assert.equal(
          target,
          frame >= 300,
          mode + " eligibility at " + frame + "/60 seconds",
        );
        log[mode + frame] = target;
        if (frame === 269 && mode === "late") {
          const hazard = structuredClone(g);
          Object.assign(hazard.riders[0], { s: 1320, x: 5.8, h: 0, v: 15 });
          hazard.end = 2400;
          tick(hazard, [4]);
          assert(hazard.riders[0].burn > 0, "combat extended terrain immunity");
        }
      }
    }
    assert.equal(hit, 61, "expected opponent hit missing");
  }
  // Boundary probes isolate resolution after testing real decisions above.
  for (const x of [0, 1.549, 1.55, 1.551])
    for (const h of [0, 0.649, 0.65, 0.651]) {
      const g = race("race", 2);
      g.riders.length = 2;
      g.t = 10;
      Object.assign(g.riders[0], { s: 110, x, h, pick: 1 });
      g.shots.push({ from: 1, to: 0, x: 0, at: 9.14, end: 10 });
      tick(g, []);
      tick(g, []);
      assert.equal(g.riders[1].score, x < 1.55 && h < 0.65 ? 400 : 0);
      assert.equal(g.shots.length, 0);
    }
  const successes = [];
  for (let delay = 11; delay < 62; delay++)
    if (!encounter("clear", delay).resolve.score) successes.push(delay);
  assert(successes.includes(26) && successes.at(-1) < 61);
  return { ...log, lastSuccessfulInput: successes.at(-1) };
}
