import { gunzipSync } from "node:zlib";
import { serve } from "../server.js";
import WebSocket from "ws";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { setTimeout as wait } from "node:timers/promises";
const access = randomBytes(24).toString("hex"),
  origin = "https://alpha.invalid";
Object.assign(process.env, {
  DYNASTY_ORIGIN: origin,
  DYNASTY_HOST_KEY: access,
  DYNASTY_ROOMS: "2",
});
await serve(async (url) => {
  const sockets = [];
  const endpoint = url.replace("http", "ws");
  for (const path of ["live", "ready"])
    assert.equal((await fetch(url + "/" + path)).status, 200);
  const denied = new WebSocket(endpoint, { origin: "https://other.invalid" });
  assert.match((await once(denied, "error"))[0].message, /403/);
  const send = (c, m) => c.send(JSON.stringify(m));
  const open = async (m, code) => {
    const c = new WebSocket(endpoint, { origin });
    sockets.push(c);
    await once(c, "open");
    c.on("message", (raw, binary) => {
      c.state = JSON.parse(binary ? gunzipSync(raw) : raw);
      if (c.state.g) assert.equal(binary, !!m.gzip);
    });
    send(c, { protocol: 51, ...m });
    if (code) {
      await once(c, "message");
      assert.equal(c.state.denied, code);
      assert.equal((await once(c, "close"))[0], code);
    }
    else await once(c, "message");
    return c;
  };
  const host = { mode: "coop", end: 750, access };
  try {
    await open({ ...host, protocol: 50 }, 4004);
    await open({ mode: "coop" }, 4003);
    await open({ join: "0".repeat(32) }, 4000);
    const a = await open({ ...host, gzip:true }),
      b = await open({ ...host, mode: "race", end: 2400 });
    assert.notEqual(a.state.id, b.state.id);
    await open(host, 4005);
    const join = a.state.id;
    const guest = await open({ join });
    const bad = await open({ join });
    await open({ join });
    await open({ join }, 4000);
    send(bad, { key: -1 });
    assert.equal((await once(bad, "close"))[0], 4001);
    send(guest, { start: true, generation: 0 });
    await wait(100);
    assert(!a.state.g);
    send(a, { start: true, generation: 0 });
    await once(a, "message");
    assert.equal(a.state.generation, 1);
    await open({ join }, 4000);
    send(guest, { key: 4, generation: 1, seq: 1 });
    send(guest, { key: 8, generation: 1, seq: 1 });
    send(guest, { key: 8, generation: 0, seq: 2 });
    await wait(150);
    assert.equal(guest.state.ack, 1);
    assert.equal(b.state.n, 1);
    assert(!b.state.g);
    assert.equal(a.state.n, 3);
    for (let n = 0; n < 100 && guest.state.g.t < 0.1; n++) await wait(50);
    assert(guest.state.g.t >= 0.1);
    guest._socket.cork();
    send(guest, { key: 260, generation: 1, seq: 2 });
    send(guest, { key: 4, generation: 1, seq: 3 });
    guest._socket.uncork();
    await wait(300);
    assert.equal(guest.state.g.riders[1].ammo, 2, "quick rescue lost");
    assert.equal(
      guest.state.g.events.filter((e) => e[2] === "burst").length,
      1,
    );
    assert.equal(guest.state.ack, 3);
    a.close();
    await once(a, "close");
    await wait(100);
    assert.equal(guest.state.host, 1);
    assert.equal(guest.state.i, 1);
    console.log(
      "Private admission, version, origin, capacity, malformed input, isolated rooms, stale and duplicate sequences, host transfer passed",
    );
  } finally {
    for (const s of sockets) s.terminate();
  }
});
