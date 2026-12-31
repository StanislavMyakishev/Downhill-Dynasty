import { decode } from "../../public/decoder.js";
import { race, tick } from "../../public/sim.js";
import { pack, unpack } from "../../public/stream.js";
import { motion } from "../../public/motion.js";
import { serve } from "../server.js";
import assert from "node:assert/strict";
import { once } from "node:events";
import WS from "ws";
import { setTimeout as wait } from "node:timers/promises";
import { gzipSync, gunzipSync } from "node:zlib";

// Deterministic ordered arrivals with modeled retransmission stalls.
let cases = 0,
  bytes = 0,
  seconds = 0;
for (const players of [2, 3, 4])
  for (const mode of ["race", "coop"])
    for (const end of [750, 2400]) {
      const g = race(mode, players, end),
        frames = [];
      let base;
      for (let i = 0; i < 1800; i++) {
        tick(g, [4 | (i % 180 < 35 ? 2 : 0), i === 310 ? 260 : 4, 4, 4]);
        if (i % 3) continue;
        const body = JSON.stringify(i % 120 ? { delta: pack(g, base) } : { g });
        bytes += gzipSync(body, { level: 1 }).length;
        const msg = decode(gzipSync(body));
        const state = msg.g ?? unpack(msg.delta, frames.at(-1));
        for (const [j, r] of state.riders.entries()) {
          const actual = g.riders[j];
          assert(
            Math.abs(actual.s - r.s) < 0.00051 &&
              Math.abs(actual.x - r.x) < 0.00051
          );
          for (const k of ["ammo", "score", "finish", "crash", "key"])
            assert.equal(actual[k], r[k]);
        }
        assert.deepEqual(state.events, g.events);
        frames.push(state);
        base = structuredClone(g);
      }
      seconds += 30;
      for (const [rtt, jitter, loss] of [
        [20, 2, 0],
        [50, 5, 0],
        [80, 15, 0.005],
        [150, 30, 0.01],
        [250, 50, 0.03],
        [400, 100, 0.05],
      ]) {
        const m = motion();
        let next = 0,
          latest,
          received;
        const arrivals = frames.reduce((a, f, i) => {
          a.push(
            Math.max(
              a.at(-1) ?? 0,
              i * 50 +
                rtt / 2 +
                jitter * Math.sin(i) +
                ((i * 73) % 1000 < loss * 1000 ? rtt : 0)
            )
          );
          return a;
        }, []);
        for (let now = 0; now < 31000; now += 1000 / 60) {
          while (arrivals[next] <= now) {
            latest = frames[next++];
            m.snapshot(latest, (received = now));
          }
          if (!latest) continue;
          const view = m.frame(latest, 0, received, now);
          assert(view.riders.every((r) => Number.isFinite(r.s + r.x + r.h)));
          assert.equal(view.riders[0].ammo, latest.riders[0].ammo);
        }
        assert.equal(next, frames.length);
        cases++;
      }
    }
console.log(
  cases,
  "ordered arrival scenarios, compressed body KB/s",
  bytes / seconds / 1000
);
await serve(async (url) => {
  const clients = [];
  async function open(data) {
    const c = new WS(url.replace("http", "ws"));
    clients.push(c);
    await once(c, "open");
    c.on("message", (buf, binary) => {
      const m = JSON.parse(binary ? gunzipSync(buf) : buf);
      if (m.delta) m.g = unpack(m.delta, c.state.g);
      c.state = m;
    });
    c.send(JSON.stringify({ protocol: 51, gzip: true, compact: 1, ...data }));
    await once(c, "message", { signal: AbortSignal.timeout(3000) });
    return c;
  }
  try {
    const a = await open({ mode: "coop" }),
      { id: join, seat: resume } = a.state;
    const b = await open({ join });
    assert.notEqual(b.state.seat, resume);
    a.send(JSON.stringify({ start: true, generation: 0 }));
    await wait(400);
    assert(a.state.delta);
    assert.equal((await open({ join, resume })).state.denied, 4000);
    a.terminate();
    await wait(250);
    assert.equal(b.state.host, 1);
    const restored = await open({ join, resume });
    assert.equal(restored.state.i, 0);
    assert.notEqual(restored.state.seat, resume);
    assert.equal(restored.state.generation, 1);
    assert.equal((await open({ join, resume })).state.denied, 4000);
    restored.send(JSON.stringify({ seq: 1, key: 4, generation: 1 }));
    await wait(300);
    assert.equal(restored.state.ack, 1);
    console.log("Seat isolation, replay refusal, recovery, controls passed");
  } finally {
    for (const c of clients) c.terminate();
  }
});
