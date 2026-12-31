import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

export const read = (file) => JSON.parse(readFileSync(file, "utf8"));
export const digest = (file) =>
  createHash("sha256").update(readFileSync(file)).digest("hex");
export function snapshot() {
  const files = {};
  function add(p) {
    if (statSync(p).isDirectory())
      for (const name of readdirSync(p).sort()) add(join(p, name));
    else files[p] = digest(p);
  }
  for (const p of readdirSync(".")
    .filter((p) => /\.(js|ts)$/.test(p))
    .sort())
    add(p);
  for (const p of [
    "public",
    "tests",
    "package.json",
    "package-lock.json",
    "docs/validation/cases.json",
    "docs/validation/report.mjs",
  ])
    add(p);
  return {
    files,
    build: createHash("sha256").update(JSON.stringify(files)).digest("hex"),
  };
}
export const suites = (release) => [
  "core",
  "economy",
  "riding",
  "contacts",
  "encounter",
  "fairness",
  "faults",
  "browser",
  "field",
  "handover",
  ...(release ? ["audio", "repairs", "completion", "startup", "rooms"] : []),
];
export const clips = [
  "sprint",
  "locked",
  "signature",
  "combo",
  "bail",
  "saved",
  "airFinish",
  "rescue",
  "clear",
  "slide",
  "hard",
  "hit",
  "late",
  "jump",
  "control",
  "lip",
  "front",
  "left",
  "right",
  "cave",
  "passLeft",
  "passRight",
];
export function verify(run, build) {
  assert.equal(run.build, build, "stale build");
  for (const name of suites(run.release))
    assert.equal(run.checks[name]?.status, "pass", "required check: " + name);
  assert(
    run.checks.economy.IN05?.duration > 0 &&
      run.checks.economy.TR03?.landings === 4,
    "missing economy trigger"
  );
  assert(
    run.checks.browser.tricks?.transitions === 72 &&
      run.checks.browser.tricks.rotations === 4 &&
      run.checks.browser.tricks.legSamples === 1152,
    "missing trick coverage"
  );
  assert(run.checks.browser.hiddenReadyDetected, "missing readiness test");
  assert(run.checks.encounter.launchCount === 6, "missing launches");
  assert(
    run.checks.browser.hiddenAlertDetected &&
      run.checks.browser.obstructionDetected,
    "missing browser evidence"
  );
}
export function ready(dir) {
  const run = read(join(dir, "run.json"));
  verify(run, snapshot().build);
  assert(
    run.release && run.state === "awaiting review",
    "no successful release run"
  );
  for (const [name, sha] of Object.entries(run.artifacts))
    assert.equal(digest(join(dir, name)), sha, "artifact changed: " + name);
  const review = read(join(dir, "review.json"));
  assert(
    review.build === run.build &&
      run.id === review.id &&
      review.reviewer?.trim(),
    "missing reviewer or mismatched run"
  );
  const m5 = read(join(dir, "m5.json"));
  assert.equal(m5.matrix.length, 150);
  assert.equal(m5.frames.length, 960);
  assert.equal(read(join(dir, "fit.json")).length, 288);
  for (let i = 0; i < 960; i += 2) {
    const file = join("m5", String(i).padStart(4, "0") + ".jpg");
    assert(run.artifacts[file], "missing " + file);
    if (i > 0)
      assert.notEqual(
        run.artifacts[file],
        run.artifacts[join("m5", String(i - 2).padStart(4, "0") + ".jpg")]
      );
  }
  const vision = read(join(dir, "vision.json"));
  for (const file of [
    "m5.mp4",
    "m5.json",
    "fit.json",
    "tricks.mp4",
    "transitions.json",
    "legs.json",
    "menu.png",
    "paused.png",
    "riding.png",
    "tricks-guide.png",
    "online-menu.png",
    "tutorial.png",
    "catalogue.png",
    "practice.png",
    "landed.png",
    "gate.png",
    "play.png",
    "online.png",
    "recovery.png",
    "handover.json",
    "encounter.json",
    "vision.json",
    "economy.json",
  ])
    assert(run.artifacts[file], "missing evidence: " + file);
  assert(
    review.m5?.verdict === "pass" &&
      review.m5.notes.trim() &&
      review.tricks?.verdict === "pass" &&
      review.tricks.notes.trim(),
    "trick motion review pending"
  );
  assert(
    review.startup?.verdict === "pass" && review.startup.notes.trim(),
    "startup review pending"
  );
  assert(
    review.team?.verdict === "pass" && review.team.notes.trim(),
    "team review pending"
  );
  for (const name of clips) {
    assert(run.artifacts[name + ".mp4"], "missing recording");
    const frames = vision.scenes[name].frames;
    assert(
      frames.length > 0 &&
        frames.every(
          (_, i) =>
            run.artifacts[join(name, String(i + 1).padStart(4, "0") + ".jpg")]
        ),
      "incomplete sequence " + name
    );
    const item = review.scenes[name];
    assert(
      item?.verdict === "pass" && item.notes.trim(),
      "review pending: " + name
    );
  }
  return run;
}
