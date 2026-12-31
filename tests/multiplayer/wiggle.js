import assert from "node:assert/strict";
import { race, tick } from "../../public/sim.js";
import { motion } from "../../public/motion.js";
import { pack, unpack } from "../../public/stream.js";

// Two players, ordinary slalom, ordered packets with varying delay.
for (const hz of [60, 120])
  for (const id of [0, 1]) {
    const m = motion(),
      g = race("coop", 2, 2400),
      sends = [],
      packets = [];
    const keys = [4, 4];
    let base,
      wire,
      latest,
      last,
      seq = 0,
      ack = 0,
      tickNo = 0,
      worst = 0,
      reverse = 0,
      snap = 0,
      samples = 0;
    g.t = 2;
    Object.assign(g.riders[id], { s: 85, x: 0, v: 20, key: 4 });
    for (let frame = 0; frame < hz * 11; frame++) {
      const now = (frame * 1000) / hz;
      if (frame % (hz / 2) === 0) {
        const key = [6, 5, 5, 6][seq % 4];
        m.input(++seq, key, now);
        sends.push({ seq, key, time: now + 65 + 30 * Math.sin(seq) });
      }
      if (frame % (hz / 60) === 0) {
        while (sends[0]?.time <= now) {
          const e = sends.shift();
          keys[id] = e.key;
          ack = e.seq;
        }
        // An authoritative hit used to bypass presentation entirely.
        if (tickNo === 240) g.riders[id].stagger = 0.42;
        tick(g, keys);
        if (tickNo++ % 3 === 0) {
          wire = base
            ? unpack(JSON.parse(JSON.stringify(pack(g, base))), wire)
            : structuredClone(g);
          base = structuredClone(g);
          packets.push({
            wire,
            ack,
            time: now + 65 + 40 * Math.sin(tickNo * 0.38),
          });
        }
      }
      while (packets[0]?.time <= now) {
        latest = packets.shift();
        latest.received = now;
        m.ack(latest.ack, now);
        m.snapshot(latest.wire, now);
      }
      if (!latest) continue;
      const p = m.frame(latest.wire, id, latest.received, now).riders[id];
      assert(!p.crash);
      if (last) {
        const error = p.x - last.x - last.dx / hz;
        worst = Math.max(worst, Math.abs(error));
        if (p.s < last.s) reverse++;
        snap = Math.max(snap, Math.abs(p.dx - last.dx));
        samples++;
      }
      last = p;
    }
    console.log({ hz, id, samples, worst, reverse, snap });
    assert(samples > hz * 10);
    assert.equal(reverse, 0);
    assert(snap * hz <= 125.001, "abrupt steering correction");
    assert(worst * hz < 10, "lateral snap");
  }

// Isolate the correction around an input reversal while a nearby rider
// changes the projected push. Use confirmed velocity during a stagger.
{
  const m = motion(),
    shown = [];
  for (const [i, dx] of [5, 5, 0, -2, 6, 6, 6, -7, -7, -7, -7, -7].entries()) {
    const g = race("coop", 2),
      now = (i * 1000) / 60;
    g.t = 2 + i / 60;
    Object.assign(g.riders[1], { s: 30 + i / 3, v: 20, dx, stagger: 0.2 });
    m.snapshot(g, now);
    shown.push(m.frame(g, 1, now, now).riders[1].dx);
  }
  assert(shown.at(-1) < 0, "deliberate turn was lost");
  for (let i = 2; i < shown.length; i++) {
    const a = shown[i - 1] - shown[i - 2],
      b = shown[i] - shown[i - 1];
    assert(
      !(a * b < 0 && Math.min(Math.abs(a), Math.abs(b)) > 1),
      "one-frame steering rebound"
    );
  }
}
{
  const m = motion(),
    g = race("coop", 2);
  g.t = 1;
  Object.assign(g.riders[0], { s: 55, v: 20, key: 4 });
  m.snapshot(g, 0);
  const positions = [0, 50, 100, 195, 275, 480].map(
    (now) => m.frame(g, 0, 0, now).riders[0].s
  );
  assert(positions[2] > positions[0]);
  assert(
    positions.every((s, i) => !i || s >= positions[i - 1]),
    "stale snapshot sent bike backwards"
  );
  assert.equal(
    positions.at(-1),
    positions.at(-2),
    "stale state kept advancing"
  );
}

// A slow renderer drains several snapshots in one frame. It must still
// recover from a brief gap without rewinding the rider.
{
  const m = motion(),
    g = race("coop", 2);
  g.t = 2;
  Object.assign(g.riders[0], { s: 55, v: 20, key: 4 });
  let previous,
    received,
    wire,
    frames = 0;
  for (let n = 0; n < 240; n++) {
    tick(g, [4, 4]);
    const now = (n * 1000) / 60;
    if (n % 3 === 0 && (n < 60 || n > 88)) {
      received = now;
      wire = structuredClone(g);
      m.snapshot(wire, now);
    }
    if (n % 5 === 0) {
      const p = m.frame(wire, 0, received, now).riders[0];
      if (previous)
        assert(p.s >= previous.s, "slow frame sent rider backwards");
      previous = p;
      frames++;
    }
  }
  assert(frames === 48 && previous.s > 120);
}
