import assert from "node:assert/strict";
import {join} from "node:path";
import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 800, height: 600 } });
  const errors=[];
  p.on("pageerror", e=>errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() !== "warning") console.log(m.text().slice(0, 1200));
  });
  p.on("response", (r) => {
    if (r.status() > 399) errors.push(r.url());
  });
  await p.goto((process.env.TEST_URL || "http://localhost:4187"));
  await p.waitForTimeout(1700);
  await p.screenshot({ path: join(process.env.TEST_DIR || "/private/tmp","menu.png") });
  await p.click("#solo", { timeout: 60000 });
  await p.screenshot({ path: join(process.env.TEST_DIR || "/private/tmp","gate.png") });
  await p.keyboard.down("w");
  await p.waitForTimeout(5300);
  await p.screenshot({ path: join(process.env.TEST_DIR || "/private/tmp","play.png") });
  assert.deepEqual(errors,[]);
  assert(await p.locator("#menu").isHidden());
} finally {
  await b.close();
}
