import { setup, falls } from "./falls.js";
import { tick, split } from "../../public/sim.js";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import assert from "node:assert/strict";
export async function inspectM5(page, dir, release) {
  const matrix = falls();
  assert.deepEqual(matrix, falls());
  const fits = await page.evaluate(() => {
    const rows = [];
    for (const state of [
      { v: 0 },
      {},
      { charge: 1 },
      { land: 0.135 },
      { arm: 0.22, attack: 2 },
      { guard: 3, v: 7 },
    ])
      for (const dx of [-8, 0, 8])
        for (let n = 0; n < 16; n++) {
          const sample = window.fit({
            ...state,
            dx,
            cadence: (n * Math.PI) / 8,
          });
          rows.push({ state, dx, n, ...sample });
        }
    return rows;
  });
  writeFileSync(join(dir, "fit.json"), JSON.stringify(fits));
  for (const f of fits)
    assert(
      f.seat > 0.75 && f.seat < 0.81 && f.clearance > 0,
      JSON.stringify(f)
    );
  const frames = [],
    folder = join(dir, "m5");
  mkdirSync(folder, { recursive: true });
  for (const [name, state] of Object.entries({
    "Head on": { s: 560, v: 22 },
    Oblique: { s: 560, v: 30, dx: -9, x: 12 },
    "Left wall": { s: 578, x: split(578) - 5.8, dx: 12 },
    "Right wall": { s: 578, x: split(578) + 5.8, dx: -12 },
    "Glancing slide": { s: 578, x: split(578) + 5.36, dx: -3 },
    "Failed landing": {
      s: 110,
      x: 0,
      h: 1.6,
      vy: -7,
      pose: 1,
      air: 0.5,
      pitch: 1.25,
    },
    Launch: { s: 2116, x: 0, v: 22 },
    Return: { s: 2274, x: 0, v: 22, wing: true, h: 5 },
  })) {
    const g = setup({ ...state, stagger: 0 }),
      r = g.riders[0];
    let kind = "",
      recovered = false;
    for (let i = 0; i < 120; i++) {
      tick(g, [name === "Failed landing" ? 2052 : 4]);
      if (r.crash) kind = r.wreck[0].kind;
      if (kind && !r.crash) recovered = true;
      if (!release && i % 3) continue;
      const result = await page.evaluate(
        ([state, name, i, capture]) => window.m5Frame(state, name, i, capture),
        [g, name, i, release && i % 2 === 0]
      );
      if (result.data) {
        writeFileSync(
          join(folder, String(frames.length).padStart(4, "0") + ".jpg"),
          Buffer.from(result.data, "base64")
        );
        delete result.data;
      }
      frames.push({
        name,
        i,
        s: r.s,
        x: r.x,
        crash: r.crash,
        wing: r.wing,
        parts: structuredClone(r.wreck),
        ...result,
      });
      if (r.crash) assert(result.wipeout, "missing failure HUD " + name);
    }
    if (["Launch", "Return"].includes(name))
      assert.equal(!!r.wing, name === "Launch");
    else if (name === "Glancing slide") assert(!kind);
    else
      assert(
        recovered &&
          kind ===
            (name.includes("wall")
              ? "side"
              : name === "Failed landing"
                ? "landing"
                : "front"),
        name + " " + kind
      );
  }
  writeFileSync(join(dir, "m5.json"), JSON.stringify({ matrix, frames }));
  if (release) {
    const movie = spawnSync("ffmpeg", [
      "-loglevel",
      "error",
      "-framerate",
      "30",
      "-pattern_type",
      "glob",
      "-i",
      join(folder, "*.jpg"),
      "-pix_fmt",
      "yuv420p",
      "-c:v",
      "libx264",
      "-movflags",
      "+faststart",
      join(dir, "m5.mp4"),
    ]);
    assert.equal(movie.status, 0, movie.stderr?.toString());
  }
}
