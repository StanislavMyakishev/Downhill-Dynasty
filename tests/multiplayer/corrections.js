import assert from "node:assert/strict";
import { race, tick } from "../../public/sim.js";
import { motion } from "../../public/motion.js";
import { pack, unpack } from "../../public/stream.js";
for (const lag of [20, 80, 150, 250]) {
  let base,
    wire,
    m = motion(),
    g = race("coop", 2, 2400),
    queue = [],
    inputs = [],
    err = [],
    received,
    ack = 0,
    key = 0,
    seq = 0;
  for (let i = 0; i < 3600; i++) {
    const now = (i * 1000) / 60;
    if (i % 30 === 0) {
      const k = i % 120 === 0 ? 6 : i % 120 === 60 ? 5 : 4;
      m.input(++seq, k, now);
      inputs.push({ seq, key: k, due: now + lag / 2 });
    }
    while (inputs.length && inputs[0].due <= now) {
      ({ key, seq: ack } = inputs.shift());
    }
    tick(g, [key, 4]);
    if (i % 3 === 0) {
      wire =
        base && i % 120
          ? unpack(JSON.parse(JSON.stringify(pack(g, base))), wire)
          : structuredClone(g);
      base = structuredClone(g);
      queue.push({ g: wire, due: now + lag / 2 + 10 * Math.sin(i), ack });
    }
    while (queue.length && queue[0].due <= now) {
      const f = queue.shift();
      m.ack(f.ack, now);
      m.snapshot(f.g, now);
      received = { g: f.g, t: now };
    }
    if (received && received.g.t > 0) {
      const view = m.frame(received.g, 0, received.t, now);
      if (!view.riders[0].crash) err.push(m.stats.error);
    }
  }
  err.sort((a, b) => a - b);
  assert(err.length > 3000);
  if (lag === 80)
    assert(
      err[Math.floor(err.length * 0.95)] < 0.2,
      "typical correction exceeds 20cm"
    );
  console.log(lag, err.length, err[Math.floor(err.length * 0.95)]);
}
