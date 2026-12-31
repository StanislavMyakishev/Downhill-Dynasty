import { chromium } from "playwright";
import assert from "node:assert/strict";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

// Measure the animated skeleton in bike-root coordinates, excluding camera motion.
function poseProbe() {
  window.legs = () => {
    const { lean, bone, b } = riders[0];
    const local = (node) => lean.worldToLocal(node.getWorldPosition(V()));
    return ["L", "R"].map((side, i) => {
      const hip = local(bone("thigh_" + side));
      const knee = local(bone("calf_" + side));
      const ankle = local(bone("foot_" + side));
      const pedal = local(b.getObjectByName("pedal_" + side));
      const sign = i ? -1 : 1;
      return {
        toeRise: local(bone("toe_" + side)).y - ankle.y,
        ankleHeight: ankle.y,
        gripError: local(bone("hand_" + side)).distanceTo(
          V(sign * 0.305, 1.015, 0.458),
        ),
        kneeSide: sign * knee.x,
        ankleSide: sign * ankle.x,
        bend: knee.z - (hip.z + ankle.z) / 2,
        barError: ankle.distanceTo(V(sign * 0.19, 1.055, 0.405)),
        pedalError: ankle.distanceTo(pedal.add(V(0, 0.086, -0.072))),
      };
    });
  };
  window.skeleton = () => {
    const { root, lean, bone } = riders[0];
    const points = [
      "head",
      "hand_L",
      "hand_R",
      "foot_L",
      "foot_R",
      "calf_L",
      "calf_R",
      "forearm_L",
      "forearm_R",
    ].map((name) =>
      root.worldToLocal(bone(name).getWorldPosition(V())).toArray(),
    );
    return {
      points,
      pivot: lean.position.toArray(),
      angle: lean.rotation.toArray().slice(0, 3),
    };
  };
}
function driver() {
  window.startRide = (cadence = 0) => {
    menu.hidden = true;
    id = 0;
    g = race("solo", 1, 750);
    g.riders.length = 1;
    g.t = 2;
    Object.assign(g.riders[0], {
      cadence,
      s: 110,
      x: 0,
      v: 16,
      h: 5,
      vy: 6,
      pick: 1,
      trickCharge: 1800,
    });
  };
  window.frame = (key, paint = false, steps = 1) => {
    const r = g.riders[0];
    for (let i = 0; i < steps; i++) tick(g, [key]);
    window.skipScene = !paint;
    draw(g, 0, false);
    const data = { ...window.skeleton(), pose: r.pose };
    if (paint) {
      hud();
      const c = document.createElement("canvas");
      c.width = 600;
      c.height = 450;
      for (const name of ["world", "hud"])
        c.getContext("2d").drawImage($(name), 0, 0, 600, 450);
      return c.toDataURL("image/jpeg", 0.94).split(",")[1];
    }
    return data;
  };
}
export async function motion(url, dir, release) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME,
    args: ["--enable-unsafe-swiftshader"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 800, height: 600 },
    });
    await page.route("**/view.js", async (route) => {
      const res = await route.fetch();
      const code = (await res.text()).replace(
        "present(scene, camera, g.t, cave, p.v);",
        "if(!window.skipScene)present(scene, camera, g.t, cave, p.v);",
      );
      await route.fulfill({
        response: res,
        body: code + "\n(" + poseProbe + ")();",
      });
    });
    await page.route("**/game.js", async (route) => {
      const res = await route.fetch();
      await route.fulfill({
        response: res,
        body:
          (await res.text()).replaceAll("requestAnimationFrame(loop);", "") +
          "\n(" +
          driver +
          ")();",
      });
    });
    await page.goto(url);
    await page.waitForFunction(() => window.frame && window.skeleton);
    const keys = [0, 2048, 4096, 8192, 16384, 34816, 36864, 40960, 49152];
    const stats = await page.evaluate((keys) => {
      const peak = (a, b) =>
        Math.max(
          ...a.points.map((p, i) =>
            Math.hypot(...p.map((x, j) => x - b.points[i][j])),
          ),
        );
      const transitions = [];
      for (const [from, k] of keys.entries())
        for (const [to, next] of keys.entries()) {
          if (from === to) continue;
          window.startRide();
          const start = window.frame(k, false, 14);
          let prev = start,
            max = 0,
            first = 0;
          for (let i = 0; i < 12; i++) {
            const cur = window.frame(next);
            if (cur.pose !== to) throw Error("pose missing " + to);
            const [left, right] = window.legs();
            const check = (ok, issue) => {
              if (!ok)
                throw Error(issue + " " + from + " to " + to + " step " + i);
            };
            check(
              Math.hypot(...cur.points[5].map((x, j) => x - cur.points[6][j])) >
                0.11,
              "knees touching",
            );
            if (i === 11) {
              if (to === 3)
                check(
                  left.ankleSide > 0.55 &&
                    right.ankleSide < -0.55 &&
                    left.ankleHeight > right.ankleHeight + 0.2,
                  "can can split",
                );
              if (to === 4)
                check(
                  [left, right].every(
                    (l) => l.ankleHeight > 1.12 && l.toeRise > 0.08,
                  ),
                  "bar clearance",
                );
              if (to === 5 || to === 8)
                check(
                  [left, right].every((l) => l.toeRise < -0.1),
                  "folded shoe",
                );
              if (to === 6)
                check(
                  [left, right].every((l) => l.gripError > 0.4),
                  "hands on bars",
                );
              if (to === 8)
                check(
                  right.gripError < 0.02 && left.gripError > 0.4,
                  "signature grip",
                );
              if (to === 7)
                check(
                  Math.abs(cur.pivot[0] - 0.84 * Math.sin(1.13)) < 0.001,
                  "table roll " + cur.angle,
                );
            }
            const delta = peak(prev, cur);
            if (!i) first = delta;
            max = Math.max(max, delta);
            prev = cur;
          }
          transitions.push({ from, to, first, max, travel: peak(start, prev) });
        }
      return transitions;
    }, keys);
    console.log(
      "Largest joint steps",
      stats
        .slice()
        .sort((a, b) => b.max - a.max)
        .slice(0, 3),
    );
    writeFileSync(
      join(dir, "transitions.json"),
      JSON.stringify(stats, null, 2),
    );
    assert(
      stats.every((t) => t.first < 0.15 && t.max < 0.55),
      "abrupt joint transition",
    );
    assert(
      stats.length === 72 &&
        stats.filter((t) => !t.from).every((t) => t.travel > 0.45),
      "missing pose motion",
    );
    // A continuous trajectory can still fold a knee through the opposite
    // leg. Inspect the actual skeleton through every step of both exits.
    const legs = await page.evaluate((keys) => {
      const samples = [];
      for (let phase = 0; phase < 16; phase++) {
        for (const [from, to] of [
          [0, 1],
          [1, 0],
          [1, 2],
          [2, 1],
          [0, 2],
          [2, 0],
        ]) {
          window.startRide((phase * Math.PI) / 8);
          window.frame(keys[from], false, 14);
          for (let step = 1; step <= 12; step++) {
            const { pose } = window.frame(keys[to]);
            samples.push({ phase, from, to, step, pose, legs: window.legs() });
          }
        }
      }
      return samples;
    }, keys);
    writeFileSync(join(dir, "legs.json"), JSON.stringify(legs));
    for (const { phase, from, to, step, pose, legs: pair } of legs) {
      const label = phase + " / " + from + " to " + to + " step " + step;
      assert.equal(pose, to, label);
      for (const leg of pair) {
        assert(
          leg.kneeSide > 0.06 && leg.ankleSide > 0.08,
          "crossed legs " + label,
        );
        assert(leg.bend > 0, "backward knee " + label);
        if (step === 12 && to === 2)
          assert(leg.barError < 0.01, "missed handlebar " + label);
        if (step === 12 && !to)
          assert(leg.pedalError < 0.01, "missed pedal " + label);
      }
      if (step === 12 && to === 1)
        assert(
          pair[0].ankleSide > 0.7 && pair[1].pedalError < 0.01,
          "one-leg stance " + label,
        );
    }
    const rotations = [64, 1088, 65, 66];
    for (const [index, key] of rotations.entries()) {
      const angles = await page.evaluate((key) => {
        window.startRide();
        return Array.from(
          { length: 44 },
          (_, i) => window.frame(i ? 0 : key).angle,
        );
      }, key);
      const axis = index < 2 ? 0 : 1,
        sign = index === 0 || index === 2 ? -1 : 1;
      let remaining = 2 * Math.PI;
      for (const [i, angle] of angles.entries()) {
        const value = angle[axis] * sign,
          step = remaining - value;
        assert.equal(Math.abs(angle[1 - axis]), 0);
        assert(
          step >= 0 && step < (i === 0 || i === 43 ? 0.02 : 0.23),
          "rotation direction or easing",
        );
        remaining = value;
      }
      assert.equal(Math.abs(remaining), 0);
    }
    const traces = await page.evaluate((keys) => {
      return [1, 2, 3].map((stride) => {
        window.startRide();
        const trace = [];
        for (const key of [keys[2], keys[7], keys[4], keys[5], 0, 0]) {
          let sample;
          for (let i = 0; i < 6; i += stride)
            sample = window.frame(key, false, stride);
          trace.push(sample);
        }
        return trace;
      });
    }, keys);
    for (const trace of traces)
      assert.deepEqual(
        trace,
        traces[0],
        "draw cadence changed interrupted pose",
      );
    if (release) {
      const frames = join(dir, "motion");
      mkdirSync(frames, { recursive: true });
      let n = 0;
      // Two chains and four rotations, recorded at 30 fps from the game camera.
      for (let scene = 0; scene < 6; scene++) {
        await page.evaluate(() => window.startRide());
        for (let i = 0; i < 42; i++) {
          const key =
            scene < 2
              ? i >= 3 && i < 31
                ? keys[1 + 4 * scene + Math.floor((i - 3) / 7)]
                : 0
              : i === 4
                ? rotations[scene - 2]
                : 0;
          const data = await page.evaluate(
            (k) => window.frame(k, true, 2),
            key,
          );
          writeFileSync(
            join(frames, String(++n).padStart(4, "0") + ".jpg"),
            Buffer.from(data, "base64"),
          );
        }
      }
      const movie = spawnSync("ffmpeg", [
        "-loglevel",
        "error",
        "-framerate",
        "30",
        "-i",
        join(frames, "%04d.jpg"),
        "-pix_fmt",
        "yuv420p",
        "-vcodec",
        "libx264",
        "-movflags",
        "+faststart",
        join(dir, "tricks.mp4"),
      ]);
      assert.equal(movie.status, 0, movie.stderr?.toString());
    }
    return {
      legSamples: legs.length,
      transitions: stats.length,
      rotations: rotations.length,
      peak: Math.max(...stats.map((t) => t.max)),
    };
  } finally {
    await browser.close();
  }
}
