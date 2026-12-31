import assert from "node:assert/strict";
import { tick, race, split, trackLimit } from "../../public/sim.js";

function team(sender, mode, assisted) {
  const g = race(mode, 2);
  g.t = 2;
  const payer = g.riders[sender],
    fallen = g.riders[1 - sender];
  payer.ammo = 1;
  const keys = [0, 0];
  keys[fallen.i] = 128;
  tick(g, keys);
  assert(fallen.crash > 1 && fallen.wreck.length);
  keys[fallen.i] = 0;
  let recovered = 0;
  for (let n = 1; n <= 95; n++) {
    keys[payer.i] = assisted && n !== 10 ? 256 : 0;
    tick(g, keys);
    if (!fallen.crash && !recovered) recovered = n;
    if (n === 2 && mode === "coop" && assisted) {
      assert(
        payer.boost > 1.9 && fallen.boost > 1.9 && !fallen.wreck.length,
        "boosted recovery missing",
      );
      assert(g.riders.slice(2).every((r) => r.boost <= 0));
    }
  }
  const used = Number(mode === "coop" && assisted);
  assert.equal(payer.ammo, 1 - used);
  assert.equal(fallen.ammo, 3);
  assert.equal(g.events.filter((e) => e[2] === "burst").length, used);
  assert.equal(
    g.events.filter((e) => e[1] === fallen.i && e[2] === "recover").length,
    1,
  );
  assert(recovered && (used ? recovered <= 2 : recovered >= 80));
  return recovered;
}

function line(i, s, blocked) {
  return (
    (blocked ? 1 : -1) *
    ((i === 1 ? 1 : -1) * split(s) + 3.7 * Math.sin(s / 35 + i * 5))
  );
}
export function passingInput(i, a, blocked = true) {
  const error = line(i, a.s, blocked) - a.x;
  return 8 | (error < -0.1 ? 1 : error > 0.1 ? 2 : 0);
}
export function passingStart(i, blocked = true) {
  const g = race(),
    a = g.riders[0],
    b = g.riders[i];
  g.t = 12;
  g.riders.length = i + 1;
  Object.assign(a, { s: 506, x: line(i, 506, blocked), pick: 6, v: 6 });
  Object.assign(b, { s: 500, x: line(i, 500, true), v: 22, pick: 6 });
  return g;
}
function overtake(i, blocked) {
  const g = passingStart(i, blocked),
    a = g.riders[0],
    b = g.riders[i];
  let pass = 0,
    overlap = 0,
    maxStep = 0,
    nearest = Infinity;
  for (let n = 1; n <= 800 && b.s < 665; n++) {
    const x = b.x;
    tick(g, [passingInput(i, a, blocked)]);
    maxStep = Math.max(maxStep, Math.abs(b.x - x));
    if (Math.abs(b.s - a.s) < 1.25) {
      nearest = Math.min(nearest, Math.abs(a.x - b.x));
      if (Math.abs(b.x - a.x) < 0.76) overlap++;
    }
    if (!pass && b.s > a.s) pass = n;
    if (b.s > 530 && b.s < 580)
      assert((i === 1 ? b.x : -b.x) > 0, "opponent left assigned fork");
    assert(Math.abs(b.x) <= trackLimit(b.s) + 1e-6, "opponent outside course");
  }
  assert(pass > 0 && pass < 60 && b.s >= 665, "pass or merge missing");
  assert(
    maxStep < 0.3 && Number.isFinite(nearest),
    "lane discontinuity or no encounter",
  );
  assert.equal(overlap > 0, blocked, "blocker fixture missed its line");
  return { i, blocked, pass, overlap, maxStep, nearest };
}

function field(end) {
  const g = race("solo", 1, end);
  const stats = g.riders.map((r) => ({
    i: r.i,
    branch: 0,
    falls: [],
    maxStep: 0,
  }));
  for (let n = 0; n < 12000 && !g.riders.every((r) => r.finish); n++) {
    const prev = g.riders.map((r) => [r.x, r.s, r.crash]);
    const x = g.riders[0].x;
    tick(g, [4 | (x > 1 ? 1 : x < -1 ? 2 : 0)]);
    for (const r of g.riders.slice(1)) {
      const [x0, s0, down] = prev[r.i],
        row = stats[r.i];
      if (r.s < 425 || r.s > 665) continue;
      if (!down && !r.crash)
        row.maxStep = Math.max(row.maxStep, Math.abs(r.x - x0));
      if (!down && r.crash) {
        assert(
          !row.falls.some((s) => Math.abs(s - r.s) < 2.5),
          "repeated crash at one obstacle",
        );
        row.falls.push(r.s);
      }
      if (s0 < 550 && r.s >= 550) row.branch = Math.sign(r.x);
    }
  }
  assert(
    g.riders.every((r) => r.finish),
    "field stalled",
  );
  const bots = stats.slice(1);
  for (const sign of [-1, 1])
    assert(
      bots.some((b) => b.branch === sign),
      "empty branch",
    );
  assert(
    bots.every((b) => b.maxStep < 0.35 && b.branch),
    "invalid lateral step or missing fork",
  );
  return { end, bots, finish: g.riders.map((r) => r.finish) };
}
export function fieldChecks() {
  const recovery = [0, 1].map((sender) => ({
    sender,
    assisted: team(sender, "coop", true),
    natural: team(sender, "coop", false),
    race: team(sender, "race", true),
  }));
  const paths = () => ({
    passes: [1, 2].flatMap((i) =>
      [false, true].map((blocked) => overtake(i, blocked)),
    ),
    fields: [750, 2400].map(field),
  });
  const a = paths();
  assert.deepEqual(paths(), a, "path replay drift");
  return { recovery, ...a };
}
