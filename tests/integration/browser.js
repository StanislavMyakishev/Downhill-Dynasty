import { checkTraining } from "./training.js";
import { checkControls } from "./controls.js";
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { tick, race, split } from "../../public/sim.js";
import { approach, input } from "./approach.js";
import { clips } from "../evidence.js";
import { gameProbe, viewProbe } from "./probes.js";
import { passingStart, passingInput } from "../multiplayer/field.js";

const passing = { passLeft: 2, passRight: 1 };

const economyScenes = [
  "sprint",
  "locked",
  "signature",
  "combo",
  "bail",
  "saved",
  "airFinish",
  "rescue",
];
function scene(name) {
  if (economyScenes.includes(name)) {
    const team = name === "rescue";
    const g = race(
      team ? "coop" : "solo",
      team ? 2 : 1,
      ["airFinish", "saved", "combo"].includes(name) ? 2400 : 750,
    );
    g.t = 12;
    const r = Object.assign(g.riders[0], {
      s: 37,
      x: 0,
      v: 22,
      pick: 0,
      tier: 2,
      save: name === "saved",
      trickCharge: name === "locked" ? 0 : 1650,
    });
    if (name === "sprint") Object.assign(r, { s: 110, stamina: 12, pick: 1 });
    if (name === "airFinish")
      Object.assign(r, {
        s: 2394,
        h: 3,
        vy: 1,
        pending: 400,
        combo: "NO HANDER",
        pick: 27,
        zone: 5,
      });
    if (team) {
      Object.assign(r, { s: 54, x: 2, tier: 5, ammo: 1 });
      Object.assign(g.riders[1], { s: 51, x: -1, v: 20 });
    }
    return g;
  }
  if (passing[name]) return passingStart(passing[name]);
  const long = ["cave", "slide", "late", "right", "jump"].includes(name);
  const end = long ? 2400 : 750;
  if (!["lip", "cave", "left", "right", "front"].includes(name))
    return approach(name, end);
  const g = race("solo", 1, end);
  g.t = 12;
  const s = { lip: 37, cave: 1220, left: 427, right: 427, front: 552 }[name];
  Object.assign(g.riders[0], {
    s,
    x: name === "front" ? 10 : 0,
    v: 22,
    pick: Math.ceil((s - 60) / 90),
    zone: Math.floor(s / 400),
  });
  return g;
}
function steer(name, r, n) {
  if (economyScenes.includes(name)) {
    if (name === "sprint") return n < 50 ? 65536 : 4;
    if (name === "rescue") return n === 48 ? 260 : 4;
    if (name === "airFinish" || n < 42) return 4;
    if (name === "combo" || name === "saved" || name === "bail")
      return 4 | (n < 48 ? 2048 : n < 54 || name !== "combo" ? 4096 : 0);
    return n < 49 ? 49156 : 4;
  }
  if (passing[name]) return passingInput(passing[name], r);
  if (name === "lip" || name === "cave" || name === "front") return 4;
  if (name === "left" || name === "right") {
    const dx = (name === "left" ? -1 : 1) * split(r.s) - r.x;
    return 4 | (dx > 0.4 ? 2 : dx < -0.4 ? 1 : 0);
  }
  return input(name, n);
}
export async function instrument(page, url, mutant) {
  if (mutant)
    await page.route("**/instruments.js", async (route) => {
      const res = await route.fetch();
      await route.fulfill({
        response: res,
        body: (await res.text()).replace("SIGNATURE READY", ""),
      });
    });
  await page.route("**/view.js", async (route) => {
    const res = await route.fetch();
    await route.fulfill({
      response: res,
      body: (await res.text()) + "\n(" + viewProbe.toString() + ")();",
    });
  });
  await page.route("**/game.js", async (route) => {
    const res = await route.fetch();
    let src = (await res.text()).replaceAll("requestAnimationFrame(loop);", "");
    if (mutant) {
      assert(src.includes("if (text) label(text,"));
      src = src.replace(
        "if (text) label(text,",
        "if (text && !shot) label(text,",
      );
    }
    await route.fulfill({
      response: res,
      body: src + "\n(" + gameProbe.toString() + ")();",
    });
  });
  await page.goto(url);
  await page.waitForFunction(() => window.paint && window.inspectRoute);
}
function requireAlert(result, shot) {
  assert.equal(result.visible, shot, "target alert pixels");
  assert(!result.bystander && result.muted, "bystander or mute failure");
}
function requireExit(route) {
  assert(route.rider && route.exit, "blocked recovery view");
}
async function sample(page, state, options) {
  return page.evaluate(([g, o]) => window.paint(g, o), [state, options]);
}
export async function browserChecks(url, dir, release) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ["--enable-unsafe-swiftshader"],
  });
  const errors = [],
    results = { chromium: browser.version(), viewport: [800, 600], scenes: {} };
  const open = async () => {
    const page = await browser.newPage({
      viewport: { width: 800, height: 600 },
    });
    page.setDefaultTimeout(90000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    return page;
  };
  try {
    await checkControls(await open(), url, dir);
    await checkTraining(await open(), url, dir);
    const page = await open();
    await instrument(page, url, false);
    await page.click("#solo");
    results.renderer = await page.evaluate(() => {
      const gl = document.querySelector("#world").getContext("webgl2");
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      return gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    });
    for (const sign of [-1, 1])
      for (const delta of [-0.001, 0, 0.001]) {
        const mask = await page.evaluate(
          ([s, d]) => window.readControls(s * (0.2 + d), s * (0.35 + d)),
          [sign, delta],
        );
        assert.equal(mask, delta > 0 ? (sign < 0 ? 513 : 1026) : 0);
      }
    await page.keyboard.down("w");
    await page.keyboard.down("ArrowUp");
    await page.keyboard.up("w");
    assert.equal(await page.evaluate(() => window.readControls(0, 0)), 4);
    await page.keyboard.up("ArrowUp");
    assert.equal(await page.evaluate(() => window.readControls(0, 0)), 0);
    const names = release
      ? clips
      : ["hard", "clear", "slide", ...economyScenes];
    for (const name of names) {
      const g = scene(name),
        r = g.riders[0],
        frames = [],
        warnings = [];
      const path = join(dir, name);
      if (release) mkdirSync(path, { recursive: true });
      const end =
        {
          ...Object.fromEntries(economyScenes.map((n) => [n, 145])),
          lip: 145,
          cave: 145,
          left: 640,
          right: 640,
          front: 180,
          hit: 120,
          jump: 135,
          control: 130,
          passLeft: 120,
          passRight: 120,
        }[name] || 245;
      let previous = 0,
        recovered = false,
        shotFrame;
      for (let n = 0; n < end; n++) {
        const k = steer(name, r, n);
        tick(g, name === "rescue" ? [k, n === 32 ? 128 : 4] : [k]);
        if (name === "rescue" && n === 30) assert.equal(r.ammo, 3);
        if (name === "sprint" && n === 45) assert(!r.sprint && r.stamina < 5);
        if (n === 44 && ["locked", "signature"].includes(name))
          assert.equal(r.pose, name === "locked" ? 0 : 8);
        const shot = g.shots.some((s) => s.to === 0);
        const recovery = previous > 0 && r.crash === 0;
        previous = r.crash;
        if (recovery) recovered = true;
        const render =
          release || name === "slide"
            ? n % 5 === 0
            : recovery || [0, 10, 26, 60, 62, 118, 160, 204, 238].includes(n);
        if (!render && n >= 65 && !economyScenes.includes(name)) continue;
        const result = await sample(page, g, {
          render,
          capture: release && render,
        });
        requireAlert(result, shot);
        assert.equal(
          result.ready,
          r.signatureEnabled && r.trickCharge >= 1500,
          "ready cue " + name + " " + n,
        );
        if (result.visible) {
          warnings.push(n + 1);
          if (render) shotFrame ??= n + 1;
        }
        if (!render) continue;
        if (recovered && name === "hard" && frames.every((f) => !f.recovered)) {
          const blocked = await sample(page, g, {
            render: true,
            blocked: true,
          });
          assert.throws(
            () => requireExit(blocked.route),
            /blocked recovery view/,
          );
          results.obstructionDetected = true;
        }
        frames.push({
          tick: n + 1,
          s: r.s,
          x: r.x,
          crash: r.crash,
          alert: result.visible,
          ready: result.ready,
          ammo: r.ammo,
          score: r.score,
          pending: r.pending,
          stamina: r.stamina,
          tier: r.tier,
          recovered,
          ...result.route,
        });
        if (release)
          writeFileSync(
            join(path, String(frames.length).padStart(4, "0") + ".jpg"),
            Buffer.from(result.data, "base64"),
          );
      }
      if (["clear", "slide", "hard", "hit", "late", "jump"].includes(name)) {
        assert.equal(warnings.length, 52);
        assert.equal(warnings[0], 10);
        assert.equal(warnings.at(-1), 61);
        assert(shotFrame <= 26, "no visible warning before steering");
      } else assert(!warnings.length);
      if (name === "left" || name === "right")
        assert(
          r.s >= 655 && !g.events.some((e) => e[1] === 0 && e[2] === "wall"),
        );
      if (name === "lip")
        for (const cue of ["jump", "land"])
          assert(g.events.some((e) => e[1] === 0 && e[2] === cue));
      if (name === "front")
        assert(g.events.some((e) => e[2] === "wall" && e[1] === 0));
      if (passing[name])
        assert(g.riders[passing[name]].s > r.s, "no visible pass");
      if (economyScenes.includes(name)) {
        assert.equal(
          r.score,
          { combo: 525, airFinish: 400, signature: 1000 }[name] || 0,
          name,
        );
        if (name === "rescue")
          assert(
            r.ammo === 2 &&
              g.events.some((e) => e[1] === 1 && e[2] === "recover"),
          );
        if (name === "bail") assert(r.downgrade || recovered);
        if (name === "saved") assert(!r.save && r.tier === 2 && !r.crash);
      }
      const review = {
        course: g.end,
        events: g.events.filter((e) => e[1] === 0 || e[3] === 0),
        frames,
        shotFrame,
        firstHudTick: warnings[0],
        lastHudTick: warnings.at(-1),
        // Half-open intervals bounded by rendered samples, in simulation steps.
        flags: ["rider", "exit"].flatMap((point) => {
          const flags = [];
          let start;
          for (const f of frames) {
            if (!f[point]) start ??= f.tick;
            else if (start) {
              flags.push({
                point,
                start,
                clear: f.tick,
                seconds: (f.tick - start) / 60,
              });
              start = undefined;
            }
          }
          if (start) flags.push({ point, start, clear: null });
          return flags;
        }),
      };
      results.scenes[name] = review;
      writeFileSync(join(dir, "vision.json"), JSON.stringify(results, null, 2));
      console.log(
        name,
        frames.length,
        "frames",
        frames.filter((f) => !f.rider).length,
        "rider flags",
        frames.filter((f) => !f.exit).length,
        "exit flags",
        recovered ? "recovered" : "",
      );
      for (const frame of frames)
        if (!frame.crash)
          assert(frame.rider, name + " rider hidden at tick " + frame.tick);
      if (release) {
        const movie = spawnSync("ffmpeg", [
          "-loglevel",
          "error",
          "-framerate",
          "12",
          "-i",
          join(path, "%04d.jpg"),
          "-pix_fmt",
          "yuv420p",
          "-vcodec",
          "libx264",
          "-threads",
          "2",
          join(dir, name + ".mp4"),
        ]);
        if (movie.error?.code !== "ENOENT")
          assert.equal(movie.status, 0, movie.stderr?.toString());
      }
    }
    await (await import("./m5.js")).inspectM5(page,dir,release);
    assert(results.obstructionDetected);
    await page.close();
    const mutant = await open();
    await instrument(mutant, url, true);
    const g = approach();
    for (let i = 0; i < 15; i++) tick(g, [4]);
    assert(g.shots.length);
    const bad = await sample(mutant, g, { render: true });
    assert.throws(() => requireAlert(bad, true), /target alert pixels/);
    results.hiddenAlertDetected = true;
    const missing = await sample(mutant, scene("signature"), { render: true });
    assert.throws(() => assert(missing.ready, "ready cue"), /ready cue/);
    results.hiddenReadyDetected = true;
    for (const name of ["hard", ...(release ? ["late", "front"] : [])]) {
      const after = results.scenes[name].frames.filter((f) => f.recovered);
      assert(after.length > 0, name + " recovery missing");
      for (const frame of after) requireExit(frame);
    }
    assert.deepEqual(errors, []);
    writeFileSync(join(dir, "vision.json"), JSON.stringify(results, null, 2));
    return results;
  } finally {
    await browser.close();
  }
}
