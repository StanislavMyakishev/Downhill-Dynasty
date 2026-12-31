import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await browser.newPage({ viewport: { width: 800, height: 600 } });
  let errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto((process.env.TEST_URL || "http://localhost:4187"));
  await p.waitForSelector("#solo");
  for (const d of [0, 70, 423, 544, 846, 1250, 1690, 2200, 2330]) {
    await p.evaluate(async (d) => {
      let { draw } = await import("./view.js"),
        { race } = await import("./sim.js");
      let g = race("solo", 1, 2400);
      g.t = 12;
      document.querySelector("#menu").style.visibility = "hidden";
      let r = g.riders[0];
      r.s = d;
      r.v = 21;
      r.wing = d === 2200;
      r.h = r.wing ? 8 : 0;
      r.pick = Math.floor(d / 90);
      requestAnimationFrame(() => draw(g, 0, false));
    }, d);
    await p.screenshot({ path: "/private/tmp/dynasty-" + d + ".png" });
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
