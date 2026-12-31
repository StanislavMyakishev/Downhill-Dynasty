import { race, tick, poses, ramps, signatureReady } from "./sim.js";
import { display } from "./keyboard.js";
export const titles = [
  ...poses,
  "FRONT FLIP",
  "BACKFLIP",
  "360 LEFT",
  "360 RIGHT",
];
export const base = [
  0, 100, 250, 300, 200, 350, 400, 450, 1000, 400, 400, 400, 400,
];
export function chord(input, n) {
  const pc = input.preset === "modern";
  const actions =
    n <= 8
      ? [n > 4 ? "advanced" : null, ["one", "cliff", "can", "hop"][(n - 1) % 4]]
      : pc
        ? ["jump", ["forward", "back", "one", "cliff"][n - 9]]
        : [[null, "back", "left", "right"][n - 9], "flip"];
  return actions
    .filter(Boolean)
    .map((a) => display(input.map[a]))
    .join(" + ");
}
export function coach(input) {
  const learned = new Set();
  const key = (a) => display(input.map[a]);
  const pc = () => input.preset === "modern";
  let previousAir = false,
    previousCrash = false,
    recoveryUntil = 0,
    charging = false;
  return function lesson(g, k) {
    const r = g.riders[0],
      air = !!r.h;
    if (r.finish || r.wing || g.mode !== "solo") return "";
    if (g.t >= 0 && k & 4) learned.add("pedal");
    if (r.sprint) learned.add("sprint");
    if (g.t >= 0 && k & 3) learned.add("steer");
    if (r.charge > 0.05) charging = true;
    if (!previousAir && air && !(k & 16) && charging) learned.add("jump");
    if (!r.charge) charging = false;
    if (r.creditedHold && r.pose === 1) learned.add("pose");
    if (r.creditedHold && r.pose === 8) learned.add("signature");
    if (r.arm > 0) learned.add("hit");
    if (previousAir && !air && r.bank > 0 && !r.crash) learned.add("land");
    if (previousCrash && !r.crash && !learned.has("recovery")) {
      learned.add("recovery");
      recoveryUntil = g.t + 3;
    }
    previousAir = air;
    previousCrash = !!r.crash;
    if (r.crash)
      return learned.has("recovery") ? "" : "Recovering automatically";
    if (g.shots.some((s) => s.to === 0) || r.burn) return "";
    if (air) {
      if (r.pose && r.vy < 2)
        return learned.has("land") ? "" : "Release the trick before landing";
      if (r.pose || r.trick || r.vy < 0) return "";
      if (signatureReady(r) && !learned.has("signature"))
        return chord(input, 8) + "  ·  Try Signature";
      return learned.has("pose")
        ? ""
        : "Hold " + chord(input, 1) + "  ·  One Legger";
    }
    if (!(k & 4) && !learned.has("pedal") && r.s < 20)
      return "Hold " + key("pedal") + " to pedal";
    if (g.t < 0) return "";
    if (recoveryUntil > g.t)
      return (
        "Stuck? " + (pc() ? "Hold " : "Press ") + key("reset") + " to reset"
      );
    const distance = ramps.find((x) => x > r.s) - r.s;
    if (distance < 18 && !learned.has("jump")) {
      if (r.charge && distance < 7)
        return "Release " + key("jump") + " to jump";
      if (!r.charge) return "Hold " + key("jump") + " to charge";
    }
    if (!learned.has("sprint") && r.s < 15)
      return pc()
        ? "Hold " + key("sprint") + " + " + key("pedal") + " to sprint"
        : "Double-tap and hold " + key("pedal") + " to sprint";
    if (!learned.has("steer") && r.s < 32)
      return key("left") + " / " + key("right") + "  ·  Steer";
    if (signatureReady(r) && !learned.has("signature") && distance < 28)
      return chord(input, 8) + "  ·  Signature in the air";
    if (
      r.s > 50 &&
      !learned.has("hit") &&
      g.riders
        .slice(1)
        .some(
          (b) => !b.crash && Math.abs(b.s - r.s) < 2 && Math.abs(b.x - r.x) < 3,
        )
    )
      return pc()
        ? key("one") + " / " + key("cliff") + "  ·  Attack left / right"
        : key("attack") + "  ·  Attack";
    return "";
  };
}

// One private fixture per attempt. Replay advances the same fixed-step simulation.
export function attempt(target, full, recording = null) {
  const g = race("solo", 1, 750);
  g.t = 2;
  g.riders.length = 1;
  const r = Object.assign(g.riders[0], {
    s: 32,
    x: 0,
    v: 21,
    pick: 1,
    trickCharge: full ? 1800 : 0,
  });
  const tape = [];
  let airborne = false,
    matched = false,
    result = "",
    combo = "";
  function step(raw) {
    if (result) return;
    // A 52-step approach charges the real hop. Release on the 50 m lip.
    const k = recording
      ? recording[tape.length]
      : tape.length < 52
        ? 16
        : tape.length === 52
          ? 0
          : raw;
    if (!Number.isInteger(k)) throw Error("Incomplete training recording");
    tape.push(k);
    const rotating = r.trick > 1 / 60;
    tick(g, [k]);
    r.stamina = 100;

    if (r.combo) combo = r.combo;
    if (r.h) {
      airborne = true;
      if (
        target <= 8
          ? r.creditedHold && r.pose === target
          : r.trick && r.turn === [1, -1, -2, 2][target - 9]
      )
        matched = true;
    }
    if (r.crash) {
      result =
        k & 128
          ? "Reset · try again"
          : rotating
            ? "Start the rotation earlier"
            : k & 30720
              ? "Release the pose earlier"
              : "Level the bike before landing";
    } else if (airborne && !r.h) {
      result = matched
        ? "Landed · +" + r.bank + " pts"
        : target === 8 && !full
          ? "Signature needs a full meter"
          : r.bank
            ? "Other trick · +" + r.bank + " pts"
            : "No trick · hold a pose for 0.1 s in the air";
    }
  }
  return {
    g,
    r,
    target,
    full,
    tape,
    step,
    replay: !!recording,
    get result() {
      return result;
    },
    get combo() {
      return combo;
    },
    get matched() {
      return matched;
    },
  };
}
