import { race, tick } from "./public/sim.js";
import assert from "node:assert/strict";
import WebSocket from "ws";
import { once } from "node:events";
for (let gap of [20, 20.02]) {
  let g = race("coop", 2);
  g.t = gap + 1 - 1 / 60;
  g.riders[0].finish = 1;
  g.riders[1].s = 750;
  tick(g, []);
  assert.equal(g.bonus, gap === 20);
}
for (let mode of ["coop", "race"]) {
  let g = race(mode, 2);
  g.t = 1;
  tick(g, [32]);
  for (let n = 0; n < 10; n++) tick(g, []);
  assert.equal(g.riders[1].stagger > 0, mode === "race");
}
for (let end of [750, 2400]) {
  let g = race("solo", 1, end);
  for (let i = 0; i < 12000 && !g.riders.every((r) => r.finish); i++) {
    let r = g.riders[0];
    tick(g, [4 | (r.x > 1 ? 1 : r.x < -1 ? 2 : 0)]);
  }
  console.log(
    end,
    g.riders.map((r) => Math.round(r.finish))
  );
  assert.ok(g.riders.every((r) => r.finish));
}
async function room(mode) {
  let clients = [],
    id;
  try {
    for (let i = 0; i < 4; i++) {
      let c = new WebSocket((process.env.TEST_URL || "http://localhost:4187").replace(/^http/, "ws"));
      await once(c, "open");
      clients.push(c);
      c.on("message", (m) => {
        c.last = JSON.parse(m);
      });
      c.send(JSON.stringify({ join: id, mode }));
      await once(c, "message");
      id = c.last.id;
      assert.equal(c.last.i, i);
    }
    clients[0].send('{"start":true}');
    await new Promise((r) => setTimeout(r, 3150));
    clients[mode === "coop" ? 2 : 0].send('{"key":32}');
    await new Promise((r) => setTimeout(r, 370));
    for (let c of clients) {
      let g = c.last.g;
      assert.equal(g.humans, 4);
      assert.equal(g.riders.length, 10);
      assert.equal(g.events.filter((e) => e[2] === "hit").length, 1);
      assert.equal(
        g.events.find((e) => e[2] === "hit")[3],
        clients[0].last.g.events.find((e) => e[2] === "hit")[3]
      );
    }
    console.log("four clients passed", mode);
  } finally {
    clients.forEach((c) => c.close());
  }
}
await room("coop");
await room("race");
