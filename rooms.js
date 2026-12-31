import assert from "node:assert/strict";
import { join } from "node:path";
import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: [
    "--enable-unsafe-swiftshader",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
  ],
});
try {
  const errors = [];
  let url = process.env.TEST_URL || "http://localhost:4187",
    pages = [];
  for (let i = 0; i < 4; i++) {
    let p = await b.newPage({ viewport: { width: 640, height: 480 } });
    pages.push(p);
    p.setDefaultTimeout(90000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript(() => {
      const original = CanvasRenderingContext2D.prototype.fillText;
      window.notices = [];
      CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
        if (this.canvas.id === "hud" && /WIPEOUT|TEAM BOOST/.test(text))
          window.notices.push(text);
        return original.call(this, text, ...args);
      };
    });
    if (i === 1)
      await p.route("**/game.js", async (route) => {
        const response = await route.fetch();
        await route.fulfill({
          response,
          body:
            (await response.text()) +
            "\nwindow.roomInput=()=>[g.t,g.riders[id].key];",
        });
      });
    await p.goto(url);
    if (!i) await p.click("#coop");
    await p.waitForSelector("#invite");
    url = await p.inputValue("#invite");
  }
  await pages[0].waitForFunction(() =>
    document.querySelector("#msg").innerText.includes("4/4"),
  );
  await pages[0].click("#start");
  await Promise.all(
    pages.map((p) => p.waitForSelector("#menu", { state: "hidden" })),
  );
  console.log("four browser rooms started");
  await pages[0].keyboard.down("w");
  await pages[0].waitForTimeout(4600);
  await pages[0].screenshot({
    path: join(process.env.TEST_DIR || "/private/tmp", "online.png"),
  });
  // Leave two active browsers. Use real controls and observe the receiver's HUD.
  await Promise.all([pages[0].close(), pages[3].close()]);
  const [, payer, receiver] = pages;
  await payer.keyboard.down("w");
  await payer.waitForFunction(() => window.roomInput()[1] === 4);
  await payer.keyboard.press("Escape");
  const elapsed = await payer.evaluate(() => window.roomInput()[0]);
  assert(await payer.isHidden("#restart"));
  await payer.waitForFunction(
    (t) => window.roomInput()[0] > t + 0.2 && !window.roomInput()[1],
    elapsed,
  );
  await payer.screenshot({
    path: join(process.env.TEST_DIR || "/private/tmp", "online-menu.png"),
  });
  await payer.keyboard.up("w");
  await payer.keyboard.press("Escape");
  console.log("Online menu released input and server kept racing");
  await receiver.keyboard.down("r");
  await receiver.waitForFunction(
    () => window.notices.some((s) => s.includes("WIPEOUT")),
    null,
    { timeout: 8000 },
  );
  await payer.keyboard.down("q");
  await Promise.all(
    [payer, receiver].map((p) =>
      p.waitForFunction(
        () => window.notices.some((s) => s.includes("TEAM BOOST")),
        null,
        { timeout: 6000 },
      ),
    ),
  );
  await receiver.screenshot({
    path: join(process.env.TEST_DIR || "/private/tmp", "recovery.png"),
  });
  await receiver.keyboard.up("r");
  await payer.keyboard.up("q");
  console.log("Team boost visible to payer and recovered teammate");
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
