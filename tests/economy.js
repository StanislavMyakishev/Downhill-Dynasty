import assert from "node:assert/strict";
import { race, tick, signatureReady, split } from "../public/sim.js";
const sig = 49152,
  sprint = 65536;
function ride(init = {}, end = 750) {
  const g = race("solo", 1, end);
  g.t = 2;
  g.riders.length = 1;
  const r = Object.assign(g.riders[0], { s: 110, x: 0, v: 16, pick: 1 }, init);
  return {
    g,
    r,
    step: (k = 0, n = 1) => {
      while (n-- > 0) tick(g, [k]);
    },
  };
}
function close(a, b, label) {
  assert(Math.abs(a - b) < 1e-6, label + " expected " + b + " got " + a);
}
function jump(key, fast, fail) {
  const { g, r, step } = ride({ s: 37, v: 22, pick: 0, trickCharge: 1650 });
  const trace = [];
  for (let n = 1; n <= 150; n++) {
    const k = r.h ? (fail || !r.pending ? key : 0) : fast ? sprint : 4;
    step(k);
    if (
      (!trace.length && r.h) ||
      (trace.length === 1 && r.pose) ||
      (trace.length === 2 && !r.h)
    )
      trace.push({
        n,
        k,
        s: r.s,
        v: r.v,
        pose: r.pose,
        pending: r.pending,
        score: r.score,
        charge: r.trickCharge,
        stamina: r.stamina,
      });
    if (trace.length === 3) break;
  }
  assert.equal(trace.length, 3, "takeoff, pose and landing required");
  close(trace[0].charge, 1650 - trace[0].n / 4, "ground decay");
  assert.equal(r.score, fail ? 0 : key === sig ? 1000 : 100, "single payment");
  assert.equal(!!r.crash, fail);
  if (fail) step(0, 83);
  Object.assign(r, { h: 2, vy: 1 });
  step(sig);
  assert.equal(r.pose, fail ? 0 : 8);
  return { fast, fail, key, trace, next: r.pose, events: g.events };
}
export function economy() {
  for (const held of [59, 60, 61])
    for (const gap of [29, 30, 31]) {
      const { r, step } = ride();
      step(4, held);
      assert(!r.sprint);
      step(0, gap);
      step(4);
      assert.equal(r.sprint, held <= 60 && gap < 30, "double tap window");
    }
  for (const stamina of [9.99, 10, 10.01, 50, 100]) {
    const { r, step } = ride({ stamina, trickCharge: 800 });
    step(sprint);
    assert.equal(r.sprint, stamina > 10);
    close(
      r.stamina,
      Math.min(100, stamina + 0.1) - (stamina > 10 ? 0.45 : 0),
      "reserve",
    );
    close(r.trickCharge, 799.75, "sprint spent charge");
  }
  for (const charge of [0, 1600]) {
    const { r, step } = ride({ stamina: 50, trickCharge: charge });
    step();
    close(r.stamina, charge ? 50.15 : 50.1, "recovery");
  }
  const fast = ride(),
    normal = ride();
  let duration = 0;
  do {
    fast.step(sprint);
    normal.step(4);
    duration++;
  } while (fast.r.sprint && duration < 400);
  assert.equal(fast.r.stamina, 0);
  assert(fast.r.v > normal.r.v && fast.r.s > normal.r.s);
  const distance = fast.r.s - 110;
  fast.r.x = -3;
  fast.step(sprint, 115);
  assert(!fast.r.sprint && fast.r.stamina > 0);
  for (const signatureEnabled of [true, false])
    for (const trickCharge of [0, 1499, 1500, 1501]) {
      const { r, step } = ride({ h: 5, signatureEnabled, trickCharge });
      step(sig, 5);
      assert.equal(r.pending, 0);
      step(sig);
      const ok = signatureEnabled && trickCharge >= 1500;
      assert.equal(r.pose, ok ? 8 : 0, "locked signature");
      assert.equal(r.pending, ok ? 1000 : 0);
      assert.equal(r.attempts[8], Number(ok));
      if (ok) {
        step();
        step(sig, 12);
        assert.equal(r.pending, 1000);
        assert.equal(r.posesDone, 1);
      }
    }
  const depleted = ride({ stamina: 0 });
  depleted.step(sprint, 110);
  assert(!depleted.r.sprint);
  depleted.step();
  depleted.step(sprint);
  assert(depleted.r.sprint);
  const airborne = ride({ h: 0.01, vy: -5, stamina: 1 });
  airborne.step(sprint, 2);
  assert(!airborne.r.sprint);
  const cold = ride();
  cold.g.t = -1;
  cold.step(4);
  cold.step();
  cold.g.t = 1;
  cold.step(4);
  assert(!cold.r.sprint);
  const edge = ride({ trickCharge: 1500 });
  edge.step();
  assert(!signatureReady(edge.r));
  const ready = ride({ h: 1, trickCharge: 1500 });
  ready.step(sig, 6);
  ready.step(0, 35); // Same 41-step charge observation as the original test.
  assert.equal(ready.r.score, 1000, "single payment");
  assert.equal(ready.r.trickCharge, 1800, "charge cap");
  assert.equal(ready.r.tier, 4);
  assert.equal(ready.r.combatPoints, 100);
  for (const points of [100, 299, 300, 301, 750, 1300])
    for (const charge of [0, 1400]) {
      const { r, step } = ride({
        h: 0.01,
        vy: -5,
        pending: points,
        trickCharge: charge,
        stamina: 20,
      });
      step();
      assert.equal(signatureReady(r), points + charge >= 1500);
      assert.equal(r.tier, Math.min(5, 1 + Math.floor(points / 300)));
      assert.equal(r.combatPoints, points % 300);
      assert(r.boost <= 0);
      close(r.stamina, Math.min(100, 20.1 + points * 0.2), "landing refill");
    }
  const repeat = ride();
  for (const base of [100, 75, 50, 25, 25]) {
    Object.assign(repeat.r, { s: 110, v: 0, h: 0.7, vy: -4 });
    repeat.step(2048, 6);
    repeat.step(0, 18);
    assert.equal(repeat.r.bank, base);
  }
  for (const tier of [1, 2, 3, 4, 5])
    for (const save of [true, false]) {
      const { r, step, g } = ride({
        h: 0.01,
        vy: -5,
        stamina: 50,
        trickCharge: 900,
        save,
        tier,
      });
      step(2048);
      assert.equal(r.trickCharge, save ? 900 : 600);
      close(r.stamina, save ? 50.1 : 30.1, "crash");
      assert.equal(r.tier, save ? tier : Math.max(1, tier - 1));
      assert(!r.pending && !r.pose && !r.score && !r.repeats[1]);
      step(0, 84);
      assert.equal(
        g.events.filter((e) => ["save", "recover"].includes(e[2])).length,
        1,
      );
      Object.assign(r, { h: 1 });
      step(2048, 6);
      assert.equal(r.pending, 100);
    }
  for (const [s, x, k, event] of [
    [563.95, split(564), 0, "wall"],
    [1320, 5.8, 0, "burn"],
    [110, 0, 128, "reset"],
  ]) {
    const { g, r, step } = ride(
      { s, x, save: true, tier: 4, trickCharge: 900, pick: 18 },
      2400,
    );
    step(k);
    assert(
      g.events.some((e) => e[2] === event),
      event,
    );
    step();
    assert.equal(r.tier, k ? 3 : 4);
    assert.equal(!!r.crash, !!k);
    if (!k) assert(r.trickCharge >= 899);
  }
  for (let i = 0; i < 5; i++)
    for (const hit of [true, false]) {
      const { r, step, g } = ride({
        s: 59.95 + 90 * i,
        x: hit ? (i % 2 ? -2 : 2) : 5,
        pick: i,
        stamina: 10,
        ammo: 1,
      });
      step();
      assert.equal(
        g.events.some(
          (e) => e[2] === ["weapon", "boost", "points", "save", "power"][i],
        ),
        hit,
      );
      assert.equal(r.ammo, 1);
      assert.equal(r.trickCharge, hit && i === 2 ? 1000 : 0);
      assert.equal(r.stamina === 100, hit && i >= 2 && i !== 3);
    }
  for (const [mode, x, hit] of [
    ["race", 1.4, true],
    ["race", 5, false],
    ["coop", 1.4, false],
  ]) {
    const g = race(mode, 2);
    g.riders.length = 2;
    g.t = 2;
    const [a, b] = g.riders;
    Object.assign(a, { s: 110, x: 0, v: 16, pick: 1, combatPoints: 299 });
    Object.assign(b, { s: 110, x, v: 16, pick: 1 });
    tick(g, [32, 0]);
    for (let i = 0; i < 15; i++) tick(g, [0, 0]);
    assert.equal(a.tier, hit ? 2 : 1);
    assert.equal(a.score, hit ? 50 : 0);
    assert.equal(a.combatPoints, 299);
  }
  const gate = ride({ s: 434.95, pick: 5 });
  gate.step(4, 5);
  assert.equal(gate.r.score, 200);
  for (const end of [750, 2400])
    for (const mode of ["coop", "race"])
      for (const payer of [0, 1]) {
        const g = race(mode, 2, end);
        g.t = 2;
        g.riders.length = 3;
        const a = Object.assign(g.riders[payer], {
          s: 110,
          v: 16,
          x: 0,
          tier: 5,
          ammo: 1,
          h: 0.01,
          vy: -5,
          pending: 300,
          pick: 1,
        });
        const b = Object.assign(g.riders[1 - payer], {
          s: 104,
          x: 0,
          ammo: 2,
          pick: 1,
        });
        const bot = Object.assign(g.riders[2], { s: 125, x: 0, pick: 1 });
        const press = (k, ally = 0) => tick(g, payer ? [ally, k] : [k, ally]);
        press(0, 128);
        assert.equal(a.ammo, 3);
        press(256);
        press(256);
        assert.equal(a.ammo, mode === "coop" ? 2 : 3);
        assert.equal(!!b.crash, mode === "race");
        assert(bot.boost <= 0);
        press(32);
        assert.equal(g.shots.length, 1);
        assert.equal(a.ammo, mode === "coop" ? 1 : 2);
        press(0);
        if (mode === "coop") press(0, 128);
        a.ammo = 1;
        a.cd = 0;
        press(288);
        assert.equal(a.ammo, 0, "bottle floor");
        assert.equal(g.shots.length, mode === "coop" ? 1 : 2);
        assert.equal(b.ammo, 2);
        press(0);
        a.cd = 0;
        press(288);
        assert.equal(a.ammo, 0, "bottle floor");
        assert.equal(a.attack, 4);
        if (mode === "coop") {
          assert(!b.crash);
          assert.equal(g.events.filter((e) => e[2] === "recover").length, 2);
        }
      }
  const runs = [
    jump(sig, false, false),
    jump(sig, true, false),
    jump(sig, false, true),
    jump(2048, false, false),
  ];
  assert.deepEqual(runs[0], jump(sig, false, false));
  assert(runs[1].trace[0].n < runs[0].trace[0].n);
  return {
    IN05: { duration, distance },
    TR03: { landings: runs.length, runs },
  };
}
