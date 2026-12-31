import WebSocket from "ws";
import { once } from "node:events";
import assert from "node:assert/strict";
import { split } from "./public/sim.js";
async function check(mode, end) {
  const clients = [];
  let join;
  try {
    for (let i = 0; i < 4; i++) {
      const c = new WebSocket(
        (process.env.TEST_URL || "http://localhost:4187").replace(
          /^http/,
          "ws",
        ),
      );
      clients.push(c);
      await once(c, "open");
      c.balances = new Map();
      c.impacts = new Map();
      c.on("message", (m) => {
        const { id, g } = JSON.parse(m);
        join = id;
        if (!g) return;
        c.g = g;
        if (!g.done)
          c.balances.set(
            g.t,
            JSON.stringify([
              g.seq,
              g.riders.map((r) => [
                r.key,
                r.tapHeld,
                r.sprint,
                r.stamina,
                r.trickCharge,
                r.tier,
                r.combatPoints,
                r.ammo,
                r.score,
                r.finish,
              ]),
            ]),
          );
        if (i === 0 && g.t > 0.1 && !c.burst) {
          c.burst = true;
          c.send(JSON.stringify({ key: 0 }));
          c.send(JSON.stringify({ key: 4 }));
        }
        if (g.riders[0].sprint) c.sprinted = true;
        for (const e of g.events)
          if (["wall", "hit", "recover", "bail", "burn", "tree"].includes(e[2]))
            c.impacts.set(e[0], e);
        const r = g.riders[i],
          dx = (i % 2 ? 1 : -1) * split(r.s) - r.x;
        const key = 4 | (dx > 1 ? 2 : dx < -1 ? 1 : 0);
        if (c.key !== key) {
          c.key = key;
          setTimeout(() => {
            if (c.readyState === 1) c.send(JSON.stringify({ key }));
          }, i * 32);
        }
      });
      c.send(JSON.stringify({ join, mode, end }));
      await once(c, "message");
    }
    clients[0].send('{"start":true}');
    const until = Date.now() + 240000;
    while (!clients.every((c) => c.g?.done) && Date.now() < until)
      await new Promise((r) => setTimeout(r, 200));
    for (const c of clients) {
      assert(c.sprinted);
      let compared = 0;
      for (const [t, b] of c.balances)
        if (clients[0].balances.has(t)) {
          assert.equal(
            b,
            clients[0].balances.get(t),
            "balances diverged at " + t,
          );
          compared++;
        }
      assert(compared > 500);
      assert.equal(c.g.end, end);
      assert(c.g.done);
      assert.deepEqual(c.impacts, clients[0].impacts);
      assert.deepEqual(
        c.g.riders.map((r) => r.score),
        clients[0].g.riders.map((r) => r.score),
      );
      assert.deepEqual(
        c.g.riders.map((r) => r.finish),
        clients[0].g.riders.map((r) => r.finish),
      );
    }
    console.log(
      mode,
      end,
      clients[0].g.riders.map((r) => r.finish.toFixed(2)),
    );
    clients[0].send('{"start":true}');
    await new Promise((r) => setTimeout(r, 300));
    assert(clients.every((c) => c.g.t < 0));
    clients[3].close();
    await new Promise((r) => setTimeout(r, 300));
    assert(clients[0].g.t < 0);
  } finally {
    clients.forEach((c) => c.close());
  }
}
await Promise.all(
  ["coop", "race"].flatMap((m) => [750, 2400].map((d) => check(m, d))),
);
