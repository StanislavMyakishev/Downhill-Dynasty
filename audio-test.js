import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";

const cues = JSON.parse(readFileSync("public/cues.json"));

const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text());
  });
  page.on("pageerror", console.log);
  page.on("pageerror", (e) => errors.push(e.message));
  // Observe the actual signal from each source after its gain stage.
  await page.addInitScript(() => {
    window.signal = {};
    const start = AudioBufferSourceNode.prototype.start;
    const connect = AudioNode.prototype.connect;
    const downstream = new WeakMap();
    AudioNode.prototype.connect = function (...args) {
      downstream.set(this, args[0]);
      return connect.apply(this, args);
    };
    AudioBufferSourceNode.prototype.start = function (...args) {
      const meter = this.context.createAnalyser();
      let output = downstream.get(this);
      if (this.buffer.duration === 2) {
        output = downstream.get(downstream.get(output));
      } else if (this.loop) output = downstream.get(output);
      output.connect(meter);
      const samples = new Float32Array(meter.fftSize);
      const id =
        this.buffer.duration === 2 ? "fx" : this.loop ? "music" : "voice";
      window.signal[id] = () => {
        meter.getFloatTimeDomainData(samples);
        return Math.max(...samples.map(Math.abs));
      };
      return start.apply(this, args);
    };
  });
  page.setDefaultTimeout(150000);
  await page.goto((process.env.TEST_URL || "http://localhost:4187"));
  await page.waitForSelector("#solo");
  await page.click("#mix summary");
  assert.equal(await page.getAttribute("#hype", "aria-pressed"), "true");
  await page.click("#hype");
  assert.equal(await page.getAttribute("#hype", "aria-pressed"), "false");
  await page.click("#listen");
  const audible = async () =>
    page.waitForFunction(
      () =>
        window.signal.voice?.() > 0.01 &&
        window.signal.music?.() > 0.001 &&
        document.querySelector("#mix").dataset.music === "ducked",
      null,
      { timeout: 5000 },
    );
  await audible().catch(async (e) => {
    console.log(
      await page.evaluate(() => [
        document.getElementById("audioState").textContent,
        Object.keys(window.signal),
        window.signal.music?.(),
        window.signal.voice?.(),
      ]),
    );
    throw e;
  });
  await page.waitForFunction(
    () => document.querySelector("#mix").dataset.music === "playing",
  );
  await page.keyboard.press("m");
  await page.click("#listen");
  assert.equal(await page.getAttribute("#mix", "data-voice"), "muted");
  await page.keyboard.press("m");
  await page.evaluate(() => {
    for (const id of ["music", "fx"]) {
      const input = document.getElementById(id);
      input.value = 0;
      input.dispatchEvent(new Event("input"));
    }
  });
  await page.waitForFunction(() => window.signal.music() < 0.0001);
  await page.reload();
  await page.waitForSelector("#solo");
  assert.equal(await page.inputValue("#music"), "0");
  await page.evaluate(() => {
    for (const id of ["music", "fx"]) {
      const input = document.getElementById(id);
      input.value = 70;
      input.dispatchEvent(new Event("input"));
    }
  });
  assert.equal(await page.getAttribute("#hype", "aria-pressed"), "false");
  await page.click("#mix summary");
  await page.click("#hype");
  await page.click("#solo");
  await audible().catch(async (e) => {
    console.log(
      await page.evaluate(() => [
        document.getElementById("audioState").textContent,
        Object.keys(window.signal),
        window.signal.music?.(),
        window.signal.voice?.(),
      ]),
    );
    throw e;
  });
  await page.waitForFunction(() =>
    document.querySelector("#sub").textContent.includes("走走走"),
  );
  await page.waitForFunction(() => window.signal.voice() > 0.01);
  const levels = await page.evaluate(async () => {
    const c = new OfflineAudioContext(1, 1, 24000);
    const data = await c.decodeAudioData(
      await (await fetch("audio/calls.mp3")).arrayBuffer(),
    );
    const offsets = await (await fetch("audio/calls.json")).json();
    const pcm = data.getChannelData(0);
    return Object.fromEntries(
      Object.entries(offsets).map(([id, [t, d]]) => {
        const a = pcm.slice(t * 24000, (t + d) * 24000);
        return [
          id,
          t >= 0 &&
            t + d <= data.duration + 0.002 &&
            a.some((v) => Math.abs(v) > 0.05),
        ];
      }),
    );
  });
  for (const id in cues) assert.equal(levels[id], true, id);
  assert.deepEqual(errors, []);
  console.log(
    "Verified race playback, ducking, mute, saved volumes and",
    Object.keys(cues).length,
    "audible lines",
  );
} finally {
  await browser.close();
}
