import WebSocket from "ws";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import assert from "node:assert/strict";

async function waitFor(test, reason, ms = 6000) {
  const limit = Date.now() + ms;
  while (!test()) {
    assert(Date.now() < limit, reason);
    await delay(15);
  }
}
function send(c, data) {
  c.send(JSON.stringify(data));
}
export function agree(states) {
  for (const s of states.slice(1))
    assert.deepEqual(s, states[0], "clients disagree at the same tick");
}
export async function handover(url, mode, long = false) {
  const clients = [],
    observations = [];
  let join;
  try {
    for (let i = 0; i < 4; i++) {
      const c = new WebSocket(url.replace(/^http/, "ws"));
      clients.push(c);
      c.history = new Map();
      c.on("message", (data) => {
        c.last = JSON.parse(data);
        const { g } = c.last;
        if (g) {
          c.history.set(g.t, c.last);
          if (c.history.size > 120)
            c.history.delete(c.history.keys().next().value);
        }
      });
      await once(c, "open");
      send(c, { join, mode, end: 750 });
      await waitFor(
        () => clients.every((p) => p.last?.n === i + 1),
        "waiting for roster",
      );
      join = c.last.id;
    }
    const [creator, host, next, peer] = clients;
    creator.close();
    await waitFor(
      () =>
        clients
          .slice(1)
          .every(
            (p, i) => p.last.n === 3 && p.last.host === 0 && p.last.i === i,
          ),
      "lobby host transfer",
    );
    send(peer, { start: true });
    await delay(120);
    assert(
      clients.slice(1).every((p) => !p.last.g),
      "guest started lobby",
    );
    send(host, { start: true });
    await waitFor(() => peer.last.g?.t < 0, "successor did not start");
    send(host, { key: 6 });
    send(next, { key: 4 });
    send(peer, { key: 4 });
    await waitFor(() => peer.last.g?.t > 0.25, "countdown did not end");
    assert.equal(peer.last.g.riders[0].key, 6);
    host.close();
    async function match(label, condition, ms) {
      let pair;
      await waitFor(
        () => {
          for (const [t, a] of next.history) {
            const b = peer.history.get(t);
            if (b && a.n === 2 && b.n === 2 && condition(a.g)) {
              pair = [a, b];
              return true;
            }
          }
        },
        label,
        ms,
      );
      const [a, b] = pair;
      agree([a.g, b.g]);
      assert.equal(a.host, b.host);
      assert.equal(a.host, a.i);
      assert.equal(b.i, a.i + 1);
      observations.push({
        label,
        t: a.g.t,
        host: a.host,
        slots: [a.i, b.i],
        keys: a.g.riders.slice(0, a.g.humans).map((r) => r.key),
        events: a.g.events,
      });
      return a;
    }
    const transfer = await match("midrace handover", (g) => g.t > 0.55);
    assert.equal(transfer.i, 1);
    assert.equal(transfer.ready, false);
    assert.equal(transfer.g.humans, 3);
    assert.deepEqual(
      observations.at(-1).keys,
      [0, 4, 4],
      "lost or ghost controls",
    );
    send(next, { key: 0 });
    send(next, { key: 4 });
    await match(
      "batched pedal release and press",
      (g) => g.riders[1].sprint && g.riders[1].stamina < 100,
    );
    if (mode === "coop") {
      send(peer, { key: 132 });
      const down = await match("down", (g) => g.riders[2].crash > 0);
      send(next, { key: 260 });
      const up = await match(
        "team recovery",
        (g) => g.events.some((e) => e[2] === "burst") && !g.riders[2].crash,
      );
      assert(up.g.t - down.g.t < down.g.riders[2].crash);
      assert.equal(up.g.riders[1].ammo, 2);
      assert(up.g.riders.slice(0, 3).every((r) => r.boost > 0));
      assert(up.g.events.some((e) => e[1] === 2 && e[2] === "recover"));
      await match("held", (g) => g.t > up.g.t + 0.2 && g.riders[1].ammo === 2);
      send(next, { key: 4 });
      send(peer, { key: 4 });
    }
    send(peer, { start: true });
    send(next, { start: true });
    await delay(200);
    assert(next.last.g.t > 0 && peer.last.g.t > 0, "premature rematch");
    const rejectedKeys = peer.last.g.riders.slice(0, 3).map((r) => r.key);
    console.log(mode, "after rejected start", rejectedKeys);
    // Reassert controls to isolate the subsequent rematch test.
    send(peer, { key: 4 });
    send(next, { key: 4 });
    if (long) {
      const finished = await match(
        "connected riders settled",
        (g) =>
          g.riders
            .slice(1, 3)
            .every((r) => r.settled && r.outro - r.settled > 2),
        100000,
      );
      assert.equal(finished.ready, true);
      send(peer, { start: true });
      await delay(150);
      assert(peer.last.g.t >= finished.g.t, "guest started rematch");
      send(peer, { key: 4 });
      await waitFor(
        () => next.last.g.riders[2].key === 4,
        "held input before rematch missing",
      );
      send(next, { start: true });
      await waitFor(
        () => peer.last.g.t < 0 && next.last.g.t < 0,
        "host could not rematch",
      );
      const restarted = await match(
        "fresh controls",
        (g) => g.humans === 2 && g.t > 0.1,
      );
      assert.equal(restarted.i, 0);
      assert.equal(restarted.ready, false);
      console.log(mode, "first rematch controls", observations.at(-1).keys);
      assert.deepEqual(
        observations.at(-1).keys,
        [0, 0],
        "rematch carried stale controls",
      );
      assert(
        restarted.g.riders
          .slice(0, 2)
          .every(
            (r) =>
              r.ammo === 3 &&
              !r.sprint &&
              !r.tapHeld &&
              r.stamina === 100 &&
              !r.trickCharge &&
              !r.score &&
              !r.finish,
          ),
      );
    }
    assert.deepEqual(
      rejectedKeys,
      [0, 4, 4],
      "rejected start cleared active controls",
    );
    return { mode, observations };
  } finally {
    for (const c of clients) c.close();
  }
}
