import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve } from "node:path";
let b = await chromium.launch({
  executablePath: process.env.CHROME,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  let p = await b.newPage({ viewport: { width: 1200, height: 820 } }),
    errors = [];
  p.on("pageerror", (e) => errors.push(String(e)));
  await p.goto("file://" + resolve("../Review/index.html"));
  for (let i of [1, 2, 3, 0]) {
    await p.getByRole("button").nth(i).click();
    assert.equal(await p.locator("article").count(), 13);
    assert.equal(await p.locator("img").count(), i ? 26 : 38);
  }
  await p.evaluate(() =>
    Promise.all(
      Array.from(document.images, (m) => {
        m.loading = "eager";
        return m.decode();
      }),
    ),
  );
  await p.screenshot({ path: "/private/tmp/review.png" });
  await p.goto((process.env.TEST_URL || "http://localhost:4187"));
  await p.click("#solo");
  await p.keyboard.down("w");
  await p.waitForTimeout(4700);
  await p.keyboard.down("a");
  await p.waitForTimeout(390);
  await p.keyboard.up("a");
  await p.keyboard.press("Space", { delay: 200 });
  await p.screenshot({ path: "/private/tmp/live-jump.png" });
  await p.keyboard.down("d");
  await p.waitForTimeout(450);
  await p.keyboard.up("d");
  await p.waitForTimeout(1300);
  await p.screenshot({ path: "/private/tmp/live-turn.png" });
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
