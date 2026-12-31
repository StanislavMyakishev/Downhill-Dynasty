import { race, tick, split } from "../../public/sim.js";
import assert from "node:assert/strict";

// The fourth bot reaches its own decision point at 529 m. No injected shots.
export function approach(mode = "clear", end = 750) {
  const g = race("solo", 1, end);
  g.t = 24;
  Object.assign(g.riders[0], {
    s: mode === "jump" ? 544 : 540,
    x: 1.6,
    v: 22,
    pick: 6,
    zone: 1,
  });
  Object.assign(g.riders[4], {
    s: 526,
    x: 2,
    v: 20,
    pick: 6,
    zone: 1,
    tier: mode === "control" ? 1 : 5,
  });
  return g;
}
export function input(mode, n, delay = 26) {
  if (mode === "hit") return 4;
  if (mode === "late") delay = 50;
  if (mode === "jump") return n >= 12 && n < 43 ? 20 : 4;
  if ((mode === "clear" || mode === "control") && n > 135 && n < 183) return 5;
  if (n >= delay && n < delay + 18) return 5;
  if (n >= 65 && n < (mode === "slide" ? 109 : mode === "hard" ? 123 : 0))
    return 6;
  return 4;
}
export function encounter(mode, delay = 26) {
  const g = approach(mode),
    initial = structuredClone(g),
    r = g.riders[0],
    trace = [],
    events = [];
  let shot, resolve, slide;
  for (let n = 0; n < 245; n++) {
    const seq = g.seq,
      k = input(mode, n, delay);
    tick(g, [k]);
    for (const [id, who, name, target] of g.events)
      if (id > seq) events.push({ n: n + 1, who, name, target });
    if (g.shots.length && !shot) shot = { ...g.shots[0], tick: n + 1 };
    if (shot && !resolve && !g.shots.length)
      resolve = {
        tick: n + 1,
        crash: r.crash,
        stagger: r.stagger,
        score: g.riders[4].score,
      };
    if (
      !slide &&
      r.s > 564 &&
      r.s < 592 &&
      !r.crash &&
      Math.abs(r.x - split(r.s) + 5.341) < 1e-5
    )
      slide = n + 1;
    trace.push([
      n + 1,
      k,
      r.s,
      r.x,
      r.v,
      r.h,
      r.crash,
      r.guard,
      g.shots.length,
    ]);
  }
  return { mode, initial, shot, resolve, slide, events, trace };
}
export function combined() {
  const outcomes = [];
  for (const mode of [
    "control",
    "clear",
    "slide",
    "hard",
    "hit",
    "late",
    "jump",
  ]) {
    const run = encounter(mode);
    assert.deepEqual(run, encounter(mode), "Replay drift: " + mode);
    const { shot, resolve, events, slide, trace } = run;
    if (mode === "clear")
      assert.deepEqual(
        trace.map((x) => x.slice(0, 8)),
        outcomes[0].trace.map((x) => x.slice(0, 8)),
        "dodge changed trajectory",
      );
    const count = (name, who) =>
      events.filter((e) => e.name === name && e.who === who).length;
    if (mode === "control") assert(!shot);
    else {
      assert(
        shot && shot.from === 4 && shot.to === 0 && count("incoming", 4) === 1,
        "AI launch missing",
      );
      assert.equal(resolve.tick - shot.tick, 52);
      assert(Math.abs(shot.end - shot.at - 0.86) < 1e-8);
      const hit = mode === "hit" || mode === "late";
      assert.equal(count("graze", 4), Number(hit));
      assert.equal(count("hit", 4), Number(hit));
      assert.equal(resolve.score, hit ? 400 : 0);
      if (mode === "hit") assert(resolve.stagger > 0 && !resolve.crash);
      if (mode === "late") assert(resolve.crash > 0);
      if (mode === "jump") assert(trace[resolve.tick - 2][5] >= 0.65);
    }
    assert.equal(count("wall", 0), Number(mode === "hard"), mode);
    assert.equal(
      count("recover", 0),
      Number(mode === "hard" || mode === "late"),
      mode,
    );
    if (mode === "slide") assert(slide, "glancing contact missing");
    if (mode === "clear" || mode === "control")
      assert(!slide && !trace.some((x) => x[6]));
    const recovery = events.find((e) => e.name === "recover" && e.who === 0);
    if (recovery) assert(trace.at(-1)[2] > trace[recovery.n - 1][2] + 1);
    outcomes.push(run);
  }
  return outcomes;
}
