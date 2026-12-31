import { join } from "node:path";
import assert from "node:assert/strict";
export async function checkControls(p, url, dir) {
  const press = (k) => p.keyboard.press(k),
    down = (k) => p.keyboard.down(k),
    up = (k) => p.keyboard.up(k);
  const shot = (name) => p.screenshot({ path: join(dir, name + ".png") });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(60000);
  await p.route("**/game.js", async (route) => {
    const res = await route.fetch();
    await route.fulfill({
      response: res,
      body:
        (await res.text()) +
        "\nwindow.readRace=()=>[g.t,controls(null),g.end];",
    });
  });
  await p.goto(url);
  await p.waitForSelector("#showKeys");
  const state = () => p.evaluate(() => window.readRace());
  await p.waitForFunction(() => document.querySelector("#menu").dataset.drawn);
  await shot("home");
  await press("F1");
  await p.waitForSelector("#guide[open]");
  await shot("riding");
  await p.click("[data-action=pedal]");
  await press("s");
  assert.match(await p.innerText("#message"), /Unavailable/);
  await press("z");
  assert.match(await p.innerText("#basics"), /Z/);
  await p.selectOption("#layout", "legacy");
  assert.match(await p.innerText("#basics"), /W/);
  await p.selectOption("#layout", "modern");
  assert.match(await p.innerText("#basics"), /Z/);
  await p.reload();
  await p.waitForSelector("#showKeys");
  assert.match(await p.innerText("#basics"), /Z/);
  await p.click("#showKeys");
  await p.click("#defaults");
  await p.click("[data-tab=air]");
  await shot("tricks-guide");
  assert.match(await p.innerText("#bindings"), /Signature/);
  await press("Escape");
  await p.selectOption("#course", "2400");
  await p.click("#solo");
  await down("w");
  await down("ShiftLeft");
  assert.equal((await state())[1], 65540);
  await press("Escape");
  await p.waitForSelector("#pauseBox[open]");
  const t = (await state())[0];
  await shot("paused");
  await up("w");
  await up("ShiftLeft");
  await press("F1");
  await press("Escape");
  await p.waitForTimeout(300);
  assert.deepEqual(await state(), [t, 0, 2400]);
  await press("Escape");
  await p.waitForFunction((t) => window.readRace()[0] > t, t);
  await down("Tab");
  assert.equal(await p.locator("#board div").count(), 10);
  await up("Tab");
  assert(await p.isHidden("#board"));
  await press("Escape");
  await p.click("#restart");
  assert.equal((await state())[2], 2400);
  assert((await state())[0] < 0);
  await press("Escape");
  await p.click("#exitRace");
  await p.waitForSelector("#showKeys");
  assert.deepEqual(errors, []);
  await p.close();
}
