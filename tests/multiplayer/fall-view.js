import { chromium } from "playwright";
import { serve } from "../server.js";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

function inspect() {
  window.measure = (id) => {
    const { bone, r } = riders[id];
    const local = (name) =>
      r.parent.worldToLocal(bone(name).getWorldPosition(V()));
    return ["L", "R"].map((side, i) => {
      const [hip, knee, foot] = ["thigh", "calf", "foot"].map((n) =>
        local(n + "_" + side)
      );
      const ankle = foot.clone().sub(hip),
        bend = knee.clone().sub(hip);
      bend.addScaledVector(ankle, -bend.dot(ankle) / ankle.lengthSq());
      return {
        side: (i ? -1 : 1) * foot.x,
        forward: bend.z,
        up: V(0, 1, 0).transformDirection(r.parent.matrixWorld).y,
        ankle: ankle.toArray(),
      };
    });
  };
}
async function replay() {
  const { pack, unpack } = await import("/stream.js");
  window.runFall = (who, side, burst) => {
    const server = race("coop", 2, 2400);
    server.t = 2;
    Object.assign(server.riders[who], {
      s: side ? 580 : 560,
      v: 22,
      x: side ? splitAt() + side * 5.35 : 10,
      dx: -side * 9,
      pick: 25,
      stagger: 0.4,
    });
    function splitAt() {
      return 10 * Math.sin((Math.PI * (580 - 475)) / 180) ** 2;
    }
    const rows = [];
    let base,
      wire,
      at = 0;
    socket = {};
    presentation = motion();
    previousSnapshot = null;
    let time = 100;
    const real = performance.now;
    performance.now = () => time;
    try {
      for (let frame = 0; frame < 110; frame++) {
        time += 1000 / 60;
        tick(server, [4, 4]);
        if (burst ? frame % 6 < 2 : frame % 3 === 0) {
          wire = base
            ? unpack(JSON.parse(JSON.stringify(pack(server, base))), wire)
            : structuredClone(server);
          base = structuredClone(server);
          previousSnapshot = frame ? g : null;
          g = wire;
          receivedAt = at = time;
          presentation.snapshot(g, at);
        }
        const shown = presentation.frame(visualState(), who, at, time);
        const rider = shown.riders[who];
        window.skipScene = true;
        draw(shown, who, false);
        if (rider.crash && rider.wreck.length) rows.push(window.measure(who));
      }
    } finally {
      performance.now = real;
      socket = null;
    }
    return rows;
  };
}
await serve(async (url) => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 800, height: 600 },
    });
    for (const [name, fn] of [
      ["view", inspect],
      ["game", replay],
    ])
      await page.route("**/" + name + ".js", async (route) => {
        const response = await route.fetch();
        const js = (await response.text())
          .replaceAll("requestAnimationFrame(loop);", "")
          .replace(
            "present(scene, camera, g.t, cave, p.v);",
            "if(!window.skipScene)present(scene, camera, g.t, cave, p.v);"
          );
        await route.fulfill({ response, body: js + "\n(" + fn + ")();" });
      });
    await page.goto(url);
    await page.waitForFunction(() => window.runFall && window.measure);
    let failed = 0;
    for (const id of [0, 1])
      for (const side of [0, -1, 1])
        for (const burst of [false, true]) {
          const rows = await page.evaluate(
            ([i, s, burst]) => window.runFall(i, s, burst),
            [id, side, burst]
          );
          if (process.env.TEST_DIR)
            writeFileSync(
              join(
                process.env.TEST_DIR,
                (burst ? "burst-" : "fall-") + id + "-" + side + ".json"
              ),
              JSON.stringify(rows)
            );
          let bad = 0,
            peak = 0;
          for (const [i, row] of rows.entries())
            for (const [j, leg] of row.entries()) {
              if (leg.side < 0 || leg.forward < 0) bad++;
              if (i)
                peak = Math.max(
                  peak,
                  Math.hypot(
                    ...leg.ankle.map((x, k) => x - rows[i - 1][j].ankle[k])
                  )
                );
            }
          const inverted = rows.filter((row) => row[0].up < -0.35).length;
          console.log({
            id,
            side,
            burst,
            frames: rows.length,
            bad,
            peak,
            inverted,
          });
          if (side && inverted > 0) failed++;
          if (rows.length < 65 || bad || !(peak < 0.13)) failed++;
        }
    assert.equal(failed, 0);
  } finally {
    await browser.close();
  }
});
