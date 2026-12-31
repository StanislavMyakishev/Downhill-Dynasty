import { unpack } from "../../public/stream.js";
import { gunzipSync } from "node:zlib";
import { serve } from "../../tests/server.js";
import WebSocket from "ws";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
import { split } from "../../public/sim.js";
import { readFileSync } from "node:fs";
const remote = process.env.DYNASTY_VALIDATE_RENDER === "1";
const access = remote
    ? readFileSync(0, "utf8").trim()
    : randomBytes(24).toString("hex"),
  origin = remote
    ? "https://downhill-dynasty-frankfurt.onrender.com"
    : "https://alpha.invalid";
if (!remote)
  Object.assign(process.env, {
    DYNASTY_ORIGIN: origin,
    DYNASTY_HOST_KEY: access,
    DYNASTY_ROOMS: "12",
  });
async function game(url, mode, end, size) {
  const all = [],
    started = Date.now();
  let join;
  try {
    for (let i = 0; i < size; i++) {
      const c = new WebSocket(url.replace("http", "ws"), { origin });
      all.push(c);
      await once(c, "open", { signal: AbortSignal.timeout(20000) });
      let seq = 0,
        mask = -1;
      c.samples = new Map();
      c.on("message", (raw, binary) => {
        const m = JSON.parse(binary ? gunzipSync(raw) : raw);
        if (m.delta) m.g = unpack(m.delta, c.state.g);
        c.state = m;
        const g = m.g;
        if (!g || m.generation !== 1) return;
        c.samples.set(
          g.t,
          JSON.stringify([
            g.seq,
            g.bonus,
            g.riders.map((r) => [
              r.s,
              r.x,
              r.v,
              r.ammo,
              r.score,
              r.finish,
              r.settled,
            ]),
          ])
        );
        const dx = (i % 2 ? 1 : -1) * split(g.riders[i].s) - g.riders[i].x;
        const key = 4 | (dx > 1 ? 2 : dx < -1 ? 1 : 0);
        if (!g.done && mask !== key) {
          mask = key;
          const data = JSON.stringify({ key, generation: 1, seq: ++seq });
          setTimeout(() => {
            if (c.readyState === 1) c.send(data);
          }, i * 20);
        }
      });
      c.send(
        JSON.stringify({
          protocol: 51,
          gzip: true,
          compact: 1,
          ...(join ? { join } : { mode, end, access }),
        })
      );
      await once(c, "message", { signal: AbortSignal.timeout(15000) });
      assert(!c.state.denied && c.state.id, "Admission failed");
      join = c.state.id;
    }
    all[0].send(JSON.stringify({ start: true, generation: 0 }));
    while (!all.every((c) => c.state.ready && c.state.g?.done)) {
      assert(Date.now() - started < 240000, "completion timeout");
      await wait(200);
    }
    let matched = 0;
    for (const [t, value] of all[0].samples) {
      if (!all.every((c) => c.samples.has(t))) continue;
      for (const c of all) assert.equal(c.samples.get(t), value);
      matched++;
    }
    assert(matched > 500);
    assert(
      all.every(
        (c) =>
          c.state.g.humans === size &&
          c.state.g.end === end &&
          c.state.g.mode === mode
      )
    );
    all[0].send(JSON.stringify({ start: true, generation: 1 }));
    for (let i = 0; i < 100 && !all.every((c) => c.state.generation === 2); i++)
      await wait(50);
    assert(all.every((c) => c.state.generation === 2 && c.state.g.t < 0));
    console.log(mode, end, size, "matched", matched, "rematch pass");
  } finally {
    for (const c of all) c.terminate();
  }
}
if (remote) {
  assert(/^[a-zA-Z0-9_+\/=-]{24,128}$/.test(access));
  for (const size of [2, 3, 4]) {
    if (size > 2) await wait(16500);
    await Promise.all(
      ["coop", "race"].flatMap((mode) =>
        [750, 2400].map((end) => game(origin, mode, end, size))
      )
    );
  }
} else
  await serve((url) =>
    Promise.all(
      ["race", "coop"].flatMap((mode) =>
        [750, 2400].flatMap((end) =>
          [2, 3, 4].map((n) => game(url, mode, end, n))
        )
      )
    )
  );
