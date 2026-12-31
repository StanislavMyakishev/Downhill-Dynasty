import { race } from "../public/sim.js";
import { coach, attempt, chord } from "../public/lessons.js";
import { keyboard } from "../public/keyboard.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const kb = keyboard();
kb.configure("modern", { pedal: "KeyZ", one: "KeyX" });
const lesson = coach(kb);
const g = race(),
  r = g.riders[0];
assert.match(lesson(g, 0), /Hold Z/);
assert.equal(lesson(g, 4), "");
assert.match(lesson(g, 0), /Hold Z/);
g.t = 1;
assert.match(lesson(g, 4), /sprint/);
r.sprint = true;
assert.match(lesson(g, 4), /Steer/);
assert.equal(lesson(g, 5), "");
r.s = 34;
assert.match(lesson(g, 0), /charge/);
r.charge = 1;
r.s = 46;
assert.match(lesson(g, 16), /Release/);
r.charge = 0;
r.h = 1;
r.vy = 2;
assert.match(lesson(g, 0), /Hold X/);
r.pose = 1;
r.creditedHold = true;
r.vy = -2;
assert.match(lesson(g, 0), /Release/);
r.pose = 0;
r.h = 0;
r.creditedHold = false;
r.bank = 123;
r.s = 60;
r.sprint = false;
g.riders[1].s = 60;
assert.match(lesson(g, 0), /Attack/);
r.arm = 0.3;
assert.equal(lesson(g, 0), "");
r.trickCharge = 1800;
r.h = 2;
r.vy = 2;
assert.match(lesson(g, 0), /Signature/);
r.pose = 8;
r.creditedHold = true;
lesson(g, 0);
r.pose = 0;
r.creditedHold = false;
assert.equal(lesson(g, 0), "");
r.h = 0;
r.crash = 1;
assert.match(lesson(g, 0), /automatically/);
r.crash = 0;
assert.match(lesson(g, 0), /reset/);
r.finish = 1;
assert.equal(lesson(g, 0), "");
assert.equal(coach(kb)(race("coop", 2), 0), "");
assert.equal(chord(kb, 5), "C + X");
kb.configure("legacy");
assert.equal(chord(kb, 8), "Shift + O");
assert.equal(chord(kb, 12), "D + E");
for (let target = 1; target <= 12; target++) {
  const image = readFileSync("public/tricks/" + target + ".jpg");
  assert.equal(image.readUInt16BE(0), 0xffd8);
  const k =
    target <= 8
      ? (2048 << (target - 1) % 4) + (target > 4 ? 32768 : 0)
      : 64 + 1048576 * (target - 8);
  const run = attempt(target, true);
  for (let i = 0; i < 180 && !run.result; i++) {
    run.step(i >= 54 && i < 76 ? k : 0);
    assert.equal(run.r.stamina, 100);
  }
  assert(run.matched && run.r.bank > 0 && run.result.startsWith("Landed"));
  const replay = attempt(target, true, run.tape);
  for (const _ of run.tape) replay.step(0);
  assert.deepEqual(replay.g, run.g);
  assert.equal(replay.result, run.result);
}
for (const [target, key, expected] of [
  [8, 49152, /meter/],
  [1, 2048, /Release/],
  [1, 0, /No trick/],
  [9, 64, /earlier/],
]) {
  const run = attempt(target, false);
  for (let i = 0; i < 180 && !run.result; i++) run.step(i > 90 ? key : 0);
  assert.match(run.result, expected);
  assert.equal(run.r.score, 0);
}
console.log(
  "Tutorial contexts and all twelve training landings, replays and failure cases passed",
);

for (const frames of [1,5,6]) {
  const run = attempt(1, true);
  for (let i=0; i<180 && !run.result; i++) run.step(i>=54 && i<54+frames ? 2048 : 0);
  assert.equal(!!run.matched, frames===6);
  assert.equal(run.r.bank, frames===6 ? 100 : 0);
}
