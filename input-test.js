import { keyboard } from "./public/keyboard.js";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
const src = readFileSync("public/game.js", "utf8");
const ctx = {
  keyboardInput: keyboard(),
  pause: { open: false },
  trainer: { active: false },
  $: () => ({ open: false }),
  guideUI: { handle: () => false },
  board: {},
  performance,
  socket: null,
  g: { riders: [{}] },
  id: 0,
  menu: { hidden: true },
};
runInNewContext(
  "let key=0;" +
    src.slice(
      src.indexOf("function clearInput("),
      src.indexOf("function openPause("),
    ) +
    src.slice(src.indexOf("const pedals ="), src.indexOf("function label(")) +
    ";this.mask=()=>key",
  ctx,
);
for (const [letter, arrow, bit] of [
  ["W", "Up", 4],
  ["A", "Left", 1],
  ["S", "Down", 8],
  ["D", "Right", 2],
]) {
  for (const pair of [
    ["Key" + letter, "Arrow" + arrow],
    ["Arrow" + arrow, "Key" + letter],
  ]) {
    const [a, b] = pair.map((code) => ({ code, preventDefault() {} }));
    ctx.onkeydown(a);
    ctx.onkeydown(b);
    ctx.onkeyup(a);
    assert.equal(
      ctx.mask(),
      bit,
      "Held " + b.code + " after releasing " + a.code,
    );
    ctx.onkeyup(b);
    assert.equal(ctx.mask(), 0);
    ctx.onkeydown(a);
    ctx.onblur();
    ctx.onkeydown(b);
    ctx.onkeyup(b);
    assert.equal(ctx.mask(), 0);
  }
}
console.log("Eight release orders and blur passed");
runInNewContext(
  "this.consume=()=>inputStep(key);" +
    src.slice(
      src.indexOf("function controls("),
      src.indexOf("function loop("),
    ) +
    "this.controls=controls",
  ctx,
);
ctx.onblur();
assert.equal(ctx.consume(), 131072);
for (const schedule of [[1, 1, 1], [3], [2, 1]]) {
  let events = ["onkeydown", "onkeyup", "onkeydown"],
    seen = [];
  for (const n of schedule) {
    for (let j = 0; j < n; j++)
      ctx[events.shift()]({ code: "KeyW", preventDefault() {} });
    for (let j = 0; j < n; j++) seen.push(ctx.consume());
  }
  assert.deepEqual(seen, [4, 0, 4]);
  ctx.onblur();
  assert.equal(ctx.consume(), 131072);
}
for (const [i, mask] of [
  [11, 65536],
  [7, 4],
])
  assert.equal(
    ctx.controls({ buttons: { [i]: { pressed: true } }, axes: [0, 0] }),
    mask,
  );

import { race, tick } from "./public/sim.js";
const kb = keyboard();
const press = (code, air = true) => kb.press(code, air, 0);
function ride(air = true) {
  const g = race("solo", 1, 750);
  g.t = 2;
  g.riders.length = 1;
  Object.assign(g.riders[0], {
    s: 110,
    x: 0,
    v: 16,
    h: air ? 5 : 0,
    vy: air ? 6 : 0,
    pick: 1,
    trickCharge: 1800,
  });
  return g;
}
press("ShiftLeft", false);
assert.equal(kb.read(0), 0);
press("KeyW", false);
assert.equal(kb.read(0), 65540);
const sprint = ride(false);
tick(sprint, [kb.read(0)]);
assert(sprint.riders[0].sprint);
kb.clear();
press("KeyR", false);
assert.equal(kb.read(499), 0);
assert.equal(kb.read(500), 128);
kb.release("KeyR");
assert.equal(kb.read(501), 0);
for (const [i, code] of ["KeyJ", "KeyL", "KeyU", "KeyO"].entries()) {
  for (const mod of [null, "KeyC", "ControlLeft"]) {
    kb.clear();
    if (mod) press(mod);
    press(code);
    const g = ride();
    tick(g, [kb.read(0)]);
    assert.equal(g.riders[0].pose, i + 1 + (mod ? 4 : 0));
    assert.equal(g.riders[0].arm, 0);
    assert(!(kb.read(1) & (262144 | 524288)));
  }
}
for (const [code, turn] of [
  ["KeyI", 1],
  ["KeyK", -1],
  ["KeyJ", -2],
  ["KeyL", 2],
]) {
  for (const order of [
    [code, "Space"],
    ["Space", code],
  ]) {
    kb.clear();
    press("KeyD");
    for (const c of order) press(c);
    const g = ride();
    tick(g, [kb.read(0)]);
    assert.equal(g.riders[0].turn, turn);
    assert.equal(g.riders[0].pose, 0);
    kb.release("Space");
    assert.equal(kb.read(1), 2);
  }
}
for (const [code, side] of [
  ["KeyJ", -1],
  ["KeyL", 1],
]) {
  for (const tier of [1, 5]) {
    kb.clear();
    press(code, false);
    const g = race("race", 3);
    g.t = 2;
    g.riders.length = 3;
    for (const [i, r] of g.riders.entries())
      Object.assign(r, {
        s: 110 + (i && tier === 5 ? 5 : 0),
        x: [0, -1.3, 1.3][i],
        tier,
        ammo: 2,
        v: 14,
        guard: 0,
      });
    const coasting = structuredClone(g);
    tick(coasting, [0, 0, 0]);
    tick(g, [kb.read(0), 0, 0]);
    const r = g.riders[0];
    assert.equal(r.side, side);
    assert.equal(r.dx, coasting.riders[0].dx);
    assert.equal(tier === 5 ? g.shots[0]?.to : r.aim, side === -1 ? 1 : 2);
    assert(!(kb.read(1) & 30720));
  }
}
kb.clear();
press("Space", false);
press("KeyJ");
assert.equal(kb.read(1), 16 | 2048);
const jump = ride(false);
tick(jump, [16]);
assert(jump.riders[0].charge > 0);
tick(jump, [131072]);
assert.equal(jump.riders[0].h, 0);
assert.equal(jump.riders[0].charge, 0);
kb.configure("legacy");
press("KeyE");
press("ShiftLeft");
press("KeyO");
assert.equal(kb.read(0), 49216);
assert(!kb.configure("modern", { pedal: "KeyS" }));
assert(!kb.configure("modern", { pedal: "KeyP" }));
assert(kb.configure("modern", { pedal: "KeyZ" }));
press("KeyZ");
assert.equal(kb.read(0), 4);
console.log(
  "PC and legacy bindings, directional targets, resets, jump cancellation, sprint, poses and rotations passed",
);
