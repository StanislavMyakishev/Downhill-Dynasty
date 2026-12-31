import { chromium } from "playwright";
import { serve } from "../server.js";
import WS from "ws";
import { once } from "node:events";
import assert from "node:assert/strict";
import { resolve } from "node:path";
const dir = resolve("../Review/m53"),
  before = process.argv.includes("--before");
if (before) process.chdir(dir + "/base");
await serve(async (url) => {
  const b = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 800, height: 600 },
      recordVideo: { dir, size: { width: 800, height: 600 } },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(url);
    await p.click("#coop");
    await p.waitForSelector("#invite");
    const guest = new WS(url.replace("http", "ws"));
    await once(guest, "open");
    guest.send(
      JSON.stringify({
        join: (await p.inputValue("#invite")).split("=").pop(),
        protocol: 51,
      })
    );
    guest.on("message", (raw) => {
      guest.state = JSON.parse(raw);
    });
    await p.click("#start");
    await p.waitForSelector("#menu", { state: "hidden" });
    await p.keyboard.press("F3");
    await p.keyboard.down("w");
    await p.waitForTimeout(5000);
    guest.send(JSON.stringify({ generation: 1, key: 4, seq: 1 }));
    await p.keyboard.down("d");
    await p.waitForTimeout(380);
    await p.keyboard.up("d");
    await p.waitForTimeout(1800);
    await p.keyboard.down("Space");
    await p.waitForTimeout(500);
    await p.keyboard.up("Space");
    await p.waitForTimeout(3000);
    await p.keyboard.press("q");
    await p.waitForTimeout(3000);
    console.log(
      "riders",
      guest.state.g.riders.slice(0, 2).map((r) => r.s),
      "errors",
      errors
    );
    assert(guest.state.g.riders[0].s > 0);
    assert.deepEqual(errors, []);
    await p.screenshot({
      path: dir + "/" + (before ? "before" : "after") + ".jpg",
    });
    await p.close();
    console.log(await p.video().path());
    guest.terminate();
  } finally {
    await b.close();
  }
});
