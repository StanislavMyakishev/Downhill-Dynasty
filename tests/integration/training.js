import { join } from "node:path";
import assert from "node:assert/strict";
export async function checkTraining(p, url, dir) {
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(60000);
  // Step the actual browser loop explicitly so that slow GPUs cannot miss the landing window.
  await p.route("**/game.js", async (route) => {
    const res = await route.fetch();
    await route.fulfill({
      response: res,
      body:
        (await res.text()).replaceAll("requestAnimationFrame(loop);", "") +
        `\nwindow.advanceBatch=n=>{if(n)loop(prev+n*1000/60+.001);return [g.t,g.riders[0].h,g.riders[0].score,trainer.stopped]};window.advance=(steps=1)=>{for(let i=0;i<steps;i++)loop(prev+1000/60+.001);return [g.t,g.riders[0].h,g.riders[0].score,trainer.stopped]};`,
    });
  });
  await p.goto(url);
  await p.waitForFunction(() => window.advance);
  const play = (n) => p.evaluate((n) => window.advance(n), n);
  const shot = (name) => p.screenshot({ path: join(dir, name + ".png") });
  await play(1);
  await shot("start-training");
  await p.click("#solo");
  await play(1);
  assert.match(await p.innerText("#tip"), /Hold W/);
  await shot("tutorial");
  await p.keyboard.down("w");
  await play(1);
  assert(await p.isHidden("#lesson"));
  await p.keyboard.up("w");
  await play(1);
  await p.click("#skipTips");
  await play(1);
  assert(await p.isHidden("#lesson"));
  await p.reload();
  await p.waitForFunction(() => window.advance);
  await play(1);
  await p.click("#solo");
  await play(1);
  assert(await p.isHidden("#lesson"));
  await p.keyboard.press("Escape");
  await p.click("#tipsToggle");
  await p.click("#resume");
  await play(1);
  assert(await p.isVisible("#lesson"));
  await p.keyboard.press("Escape");
  await p.click("#exitRace");
  await p.waitForFunction(() => window.advance);
  await play(1);
  await p.click("#training");
  assert.equal(await p.locator("#moves button").count(), 12);
  await p.evaluate(async () => {
    for (const b of document.querySelectorAll("#moves button")) {
      b.click();
      const img = new Image();
      img.src = document
        .querySelector("#motionPreview")
        .style.backgroundImage.split('"')[1];
      await img.decode();
      if (img.naturalWidth < 1900) throw Error("Missing demonstration");
    }
  });
  await p.click("#moves button:nth-child(5)");
  await p.waitForTimeout(950);
  await shot("catalogue");
  await p.click("#moves button:nth-child(1)");
  await p.uncheck("#slower");
  await p.click("#launch");
  assert(!(await p.isVisible("#lesson")));
  const advance = async (n) =>
    p.evaluate((n) => {
      for (let i = 0; i < n; i += 10) window.advanceBatch(Math.min(10, n - i));
      return window.advanceBatch(0);
    }, n);
  await advance(56);
  await p.keyboard.down("j");
  await advance(18);
  await shot("practice");
  assert.match(await p.innerText("#liveKeys"), /J/);
  await p.keyboard.up("j");
  const result = await advance(55);
  assert(result[2] >= 100 && result[3]);
  await shot("landed");
  const text = await p.innerText("#feedback");
  assert.match(text, /Landed/);
  await p.click("#speed");
  await p.click("#replay");
  const slow = await advance(130);
  assert(!slow[3] && slow[0] < 3);
  await advance(180);
  await p.click("#speed");
  assert.equal(await p.innerText("#feedback"), text);
  await p.keyboard.press("Enter");
  await advance(60);
  await p.keyboard.down("j");
  await advance(65);
  await p.keyboard.up("j");
  assert.match(await p.innerText("#feedback"), /Release/);
  await p.click("#catalogueBtn");
  await p.click("#moves button:nth-child(8)");
  await p.uncheck("#fullMeter");
  await p.click("#launch");
  await advance(60);
  await p.keyboard.down("c");
  await p.keyboard.down("o");
  await advance(10);
  await p.keyboard.up("o");
  await p.keyboard.up("c");
  await advance(55);
  assert.match(await p.innerText("#feedback"), /meter/);
  assert.deepEqual(errors, []);
  await p.close();
}
