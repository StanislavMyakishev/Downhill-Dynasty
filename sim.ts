const summitSectors = [
  "SUMMIT",
  "OBSERVATORY",
  "CLIFFSIDE",
  "LAVA TUBE",
  "RAINFOREST",
  "COAST",
];
export const clamp = (n: number, a: number, b: number) =>
  Math.max(a, Math.min(b, n));
const summitCurve = (s: number) =>
  12 * Math.sin(s / 41) - 9 * Math.sin(s / 26) + 4 * Math.sin(s / 15);
// Shared profile used by tires, camera and the ground mesh.
const summitSlope = (s: number) => {
  // Level the beach beyond the timing line. Leave approach grades untouched.
  if (s > 2402) s = 2402 + 5 * (1 - Math.exp(-(s - 2402) / 5));
  const drop = (start: number, length: number) =>
    clamp((s - start) / length, 0, 1);
  return (
    -s * 0.12 +
    2.4 * Math.max(0, 1 - Math.abs(s - 50) / 10) +
    1.6 * Math.sin(s / 23) +
    0.48 * Math.sin(s / 9) -
    12 * drop(15, 35) -
    17 * drop(122, 60) -
    20 * drop(255, 60) -
    24 * drop(486, 70) -
    19 * drop(788, 54) -
    20 * drop(1510, 80) -
    33 * drop(1740, 60) -
    29 * drop(2100, 80) -
    24 * drop(2300, 56) +
    5 * drop(2356, 44)
  );
};
// A course owns terrain. Events select timing lines on that terrain.
export const summit = {
  id: "O01",
  sectors: summitSectors,
  sectorLength: 400,
  halfWidth: 6.25,
  curve: summitCurve,
  slope: summitSlope,
  fork: { start: 475, end: 655, offset: 10 },
  platforms: [
    [438, 498, 8, 6],
    [518, 548, 4, 3],
    [564, 592, 5, 2.4],
  ],
  events: [
    { id: "summit-short", end: 750, label: "SUMMIT　 /　 750 M" },
    { id: "summit-full", end: 2400, label: "FULL DESCENT　 /　 2.4 KM" },
  ],
};
export const [shortEvent, fullEvent] = summit.events;
export function summitEvent(end = shortEvent.end) {
  return summit.events.find(event => event.end === end);
}
export const { sectors, curve, slope, platforms } = summit;
const { start, end: merge, offset } = summit.fork;
export const split = (s: number) =>
  s > start && s < merge
    ? offset * Math.sin((Math.PI * (s - start)) / (merge - start)) ** 2 : 0;
export const trackLimit = (s: number) => split(s) + summit.halfWidth;
export const grade = (s: number) => (slope(s + 0.65) - slope(s - 0.65)) / 1.3;
export function elapsed(g: { t: number }, r: { finish: number }) {
  return r.finish || Math.max(0, g.t);
}

export function deck(s: number, x: number) {
  for (const [a, b, w, h] of platforms)
    if (s >= a && s <= b && Math.abs(x - (a === 438 ? 0 : split(s))) <= w)
      return h * (a === 564 ? 1 : clamp((s - a) / 18, 0, 1));
  return 0;
}
// Clip each step against the deck footprint in branch-local coordinates.
// Only a crossing below the lip hits a vertical face.
function wallHit(
  s: number,
  x: number,
  y: number,
  S: number,
  X: number,
  Y: number,
  radius = 0.16
) {
  for (const [a, b, w] of platforms) {
    if (S < a || s > b) continue;
    const u = x - (a === 438 ? 0 : split(s)),
      v = X - (a === 438 ? 0 : split(S));
    if (s >= a && Math.abs(u) <= w) continue;
    const width = w + radius;
    const front = s < a ? (a - s) / (S - s || 1e-9) : -1;
    const side =
      Math.abs(u) > width
        ? (Math.sign(u) * width - u) / (v - u || 1e-9)
        : s >= a && Math.abs(v) < width
          ? 0
          : -1;
    const t = Math.max(front, side);
    if (t < 0 || t > 1) continue;
    const d = s + (S - s) * t;
    if (d < a || d > b || Math.abs(u + (v - u) * t) > width + 1e-7) continue;
    if (y + (Y - y) * t >= slope(d) + deck(d, a === 438 ? 0 : split(d)) - 0.015)
      continue;
    return {
      t: Math.max(0, t - 0.001),
      front: front >= side,
      sign: Math.sign(u),
      a,
      w: width,
    };
  }
}
// Shared pedal-to-boot envelope. Seconds remaining in a 420 ms attack.
export function kickPose(remaining: number) {
  const phase = clamp(1 - remaining / 0.42, 0, 1);
  const t = 1 - Math.abs(2 * phase - 1);
  const blend = t * t * (3 - 2 * t);
  return { blend, reach: 0.17 + 0.69 * blend, height: 0.75, forward: 0.07 };
}
export function wheelGrade(s: number, x: number) {
  const mid = deck(s, x);
  const height = (d: number) => {
    const z = deck(d, x);
    return slope(d) + (Math.abs(mid - z) < 0.4 ? z : mid);
  };
  return (height(s + 0.56) - height(s - 0.56)) / 1.12;
}
export const ramps = [
  50, 230, 352, 498, 548, 592, 846, 1260, 1580, 1884, 2110, 2317,
];
export const poses = [
  "",
  "ONE LEGGER",
  "CLIFF HANGER",
  "DOUBLE CAN CAN",
  "BAR HOP",
  "SUPERMAN",
  "NO HANDER",
  "TABLETOP",
  "SIGNATURE",
];
export const palms = [
  [360, 3.8],
  [372, -3.9],
  [222, -4.4],
];
export const lavaEdge = (s: number) => 4.9 + 0.5 * Math.sin(s * 0.11);
export const lava = (s: number, x: number) =>
  s >= 1210 && s < 1550 && Math.abs(x) >= lavaEdge(s);
type Debris = {
  settledTilt: number;
  kind: string;
  rollAxis: number;
  yawAxis: number;
  path?: number[][];
  spent: boolean;
  harmless: boolean;
  s: number;
  x: number;
  y: number;
  v: number;
  dx: number;
  dy: number;
  angle: number;
  spin: number;
};
export function race(mode = "solo", humans = 1, end = shortEvent.end) {
  return {
    mode,
    humans,
    end,
    t: -3,
    events: [] as [number, number, string, number, number][],
    seq: 0,
    bonus: false,
    done: false,
    shots: [] as {
      from: number;
      to: number;
      x: number;
      at: number;
      end: number;
    }[],
    riders: Array.from({ length: 10 }, (_, i) => ({
      i,
      s: 0,
      x: ([0, -1, 1, -2, 2, -3, 3, -4, 4, 5][i] - 0.25) * 1.23,
      v: 0,
      dx: 0,
      charge: 0,
      pitch: 0,
      weight: 0,
      h: 0,
      vy: 0,
      crash: 0,
      wreck: [] as Debris[],
      resetS: 0,
      resetX: 0,
      stagger: 0,
      guard: 0,
      combatUntil: 0,
      land: 0,
      cadence: 0,
      cd: 0,
      aim: -1,
      attack: 0,
      side: 1,
      save: false,
      arm: 0,
      boost: 0,
      ammo: 3,
      score: 0,
      finish: 0,
      roll: 0,
      outro: 0,
      settled: 0,
      missed: false,
      burn: 0,
      shock: 0,
      fork: 0,
      rear: 0,
      key: 0,
      pose: 0,
      poseTrail: "",
      turn: 0,
      combo: "",
      pending: 0,
      bank: 0,
      tier: 1,
      stamina: 100,
      exhausted: false,
      sprint: false,
      tapHeld: 0,
      tapGap: 30,
      doublePedal: false,
      signatureEnabled: true,
      trickCharge: 0,
      combatPoints: 0,
      attempts: Array(12).fill(0) as number[],
      rotations: 0,
      posesDone: 0,
      quick: false,
      lost: 0,
      downgrade: 0,
      held: 0,
      creditedHold: false,
      repeats: Array(12).fill(0) as number[],
      trick: 0,
      air: 0,
      pick: 0,
      wing: false,
      zone: 0,
    })),
  };
}
export type Game = ReturnType<typeof race>;
type Rider = Game["riders"][number];
export const signatureReady = (r: Rider) =>
  r.signatureEnabled && r.trickCharge >= 1500;
function upgrade(r: Rider) {
  r.tier = Math.min(5, r.tier + 1);
  if (r.tier === 5) r.ammo = 3;
}
// Separate score-based progress from readiness and temporary speed effects.
function award(r: Rider, points: number, combat = true) {
  r.score += points;
  r.trickCharge = Math.min(1800, r.trickCharge + points);
  r.stamina = Math.min(100, r.stamina + points * 0.2);
  if (combat) r.combatPoints += points;
  while (r.combatPoints >= 300) {
    r.combatPoints -= 300;
    upgrade(r);
  }
}
function clearChain(r: Rider) {
  r.pending =
    r.rotations =
    r.posesDone =
    r.pose =
    r.held =
    r.turn =
    r.trick =
      0;
  r.creditedHold = false;
  r.attempts.fill(0);
  r.combo = "";
}
function settle(r: Rider) {
  r.bank = Math.round(
    r.pending * (1 + r.rotations * 0.5) * Math.max(1, (r.posesDone + 1) * 0.5)
  );
  award(r, r.bank);
  r.attempts.forEach((n, i) => (r.repeats[i] += n));
  clearChain(r);
}
function stopSprint(r: Rider) {
  r.doublePedal = r.sprint = false;
  r.tapHeld = 0;
  r.tapGap = 30;
}
function pedal(
  r: Rider,
  k: number,
  press: number,
  release: number,
  frames: number
) {
  if (k & 131072) {
    stopSprint(r);
    press = release = 0;
  }
  if (press & 4) r.doublePedal = r.tapGap < 30;
  if (release & 4) {
    r.tapGap = r.tapHeld > 0 && r.tapHeld <= 60 ? 0 : 30;
    r.tapHeld = 0;
    r.doublePedal = false;
  }
  if (k & 4) r.tapHeld += frames;
  else r.tapGap = Math.min(30, r.tapGap + frames);
  const wants = !!(k & 65536) || r.doublePedal;
  if (!wants) r.exhausted = false;
  else if (!r.stamina) r.exhausted = true;
  r.sprint =
    wants &&
    !r.exhausted &&
    !(k & 8) &&
    !r.h &&
    !r.wing &&
    r.stamina > (r.sprint ? 0 : 10);
  const regen = signatureReady(r) ? 0.15 : 0.1;
  r.stamina = Math.max(
    0,
    Math.min(100, r.stamina + regen * frames) - (r.sprint ? 0.45 * frames : 0)
  );
  if (!r.stamina) {
    r.sprint = false;
    r.exhausted = true;
  }
}
export function tick(g: Game, keys: number[], dt = 1 / 60) {
  if (g.done) return;
  g.t += dt;
  const rs = g.riders,
    coop = g.mode === "coop";
  function cue(i: number, k: string, target = -1) {
    g.events.push([++g.seq, i, k, target, g.t]);
    if (g.events.length > 40) g.events.shift();
  }
  if (g.t < 0) return;
  if (g.t < dt) cue(-1, "go");
  // Recovery replaces the terrain guard. Preserve the full interval against
  // attacks without extending immunity to scenery. Ignore tick rounding at expiry.
  const protectedFromAttack = (r: Game["riders"][number]) =>
    r.guard > 0 || r.combatUntil > g.t + 1e-9;
  // Resolve telegraphed AI throws after the dodge window, never as invisible collisions.
  g.shots = g.shots.filter((shot) => {
    const a = rs[shot.to];
    if (
      (coop && shot.from < g.humans && a.i < g.humans) ||
      a.finish ||
      a.crash ||
      a.wing ||
      protectedFromAttack(a)
    )
      return false;
    if (g.t < shot.end) return true;
    if (Math.abs(a.x - shot.x) < 1.55 && a.h < 0.65) {
      const shooter = rs[shot.from];
      if (!shooter.finish) award(shooter, 400);
      cue(shooter.i, "hit");
      if (Math.abs(a.dx) > 4 || a.stagger > 0) wreck(a);
      else a.stagger = 0.42;
      a.guard = 5;
      a.combatUntil = g.t + 5;
      a.v *= 0.76;
      cue(shot.from, "graze", a.i);
    }
    return false;
  });
  function wreck(
    r: Game["riders"][number],
    reason = "bail",
    normal = 0,
    landing = 0,
    pitch = r.pitch
  ) {
    if (r.finish || r.crash) return;
    stopSprint(r);
    r.lost = r.pending;
    r.bank = 0;
    clearChain(r);
    r.quick = r.save && reason !== "reset";
    if (r.quick && reason === "bail" && !(r.s > 550 && r.s < 565)) {
      r.quick = false;
      r.save = false;
      r.guard = 2;
      r.h = r.vy = r.trick = r.pose = r.pending = 0;
      r.combo = "";
      cue(r.i, "save");
      return;
    }
    // Resolve in the face frame. Side contact keeps downhill momentum,
    // a blocked front pitches the torso over the fork. No random impulses.
    const front = reason === "wall" && !normal;
    const side = reason === "wall" && !front;
    const kind = front ? "front" : side ? "side" : landing ? "landing" : reason;
    const dir = Math.sign(r.dx || r.x || 1);
    const incidence = Math.atan2(r.dx, Math.max(1, r.v));
    const energy = clamp(
      (front ? r.v : side ? normal : landing || r.v * 0.55) / 22,
      0,
      1.5
    );
    const roll = side
      ? dir * 0.96
      : front
        ? incidence * 0.65
        : reason === "tree"
          ? dir * 0.65
          : reason === "burn"
            ? dir * 0.82
            : clamp(incidence + r.weight * 0.45, -1, 1);
    const pitchSign = landing && pitch < -0.3 ? -1 : 1;
    r.wreck = [0, 1].map((n) => ({
      kind,
      settledTilt: 0,
      rollAxis: roll * (n ? -0.85 : 1),
      yawAxis: incidence * 0.52 + (n ? -0.16 : 0.12) * dir,
      spent: false,
      harmless: reason === "reset",
      s: r.s,
      x: r.x,
      y: slope(r.s) + deck(r.s, r.x) + r.h + 0.8,
      v: front ? 0 : r.v * (n ? 0.48 : 0.75),
      dx:
        r.dx * 0.45 +
        dir * (n ? -1 : 1) * (front ? 1.6 : kind === "bail" ? 3 : 2 + energy),
      dy:
        kind === "bail"
          ? n
            ? 2
            : 3.6
          : (n ? 0.65 : 1) *
            (front
              ? 1.4 + 2.7 * energy
              : side
                ? 1 + 2 * energy
                : reason === "burn"
                  ? 4.7
                  : 1.55 + energy * 2),
      angle: 0,
      spin:
        (n ? -1 : 1) *
        pitchSign *
        (side ? 2 + energy * 4 : 2.4 + energy * 5.2 + Math.abs(pitch) * 1.5),
    }));
    r.stagger = r.dx = 0;
    r.pose = r.pending = r.held = r.turn = 0;
    r.combo = "";
    if (!r.quick) {
      if (r.tier > 1) r.downgrade = 1.35;
      r.tier = Math.max(1, r.tier - 1);
      r.combatPoints = 0;
      r.trickCharge = Math.max(0, r.trickCharge - 300);
      r.stamina = Math.max(0, r.stamina - 20);
    }
    r.save = false;
    r.resetS = r.s;
    r.resetX = r.x;
    r.charge = r.pitch = r.v = r.h = r.vy = r.trick = 0;
    r.arm = r.air = 0;
    r.aim = -1;
    r.crash = r.quick ? dt : 1.35;
    cue(r.i, reason);
  }
  // Snapshot contacts before resolving simultaneous blows in the same tick.
  const strikes = rs
    .filter((r) => r.aim >= 0 && r.arm <= (r.attack === 2 ? 0.29 : 0.3))
    .map((r) => {
      const a = rs[r.aim];
      const kick = r.attack === 2,
        boot = kickPose(r.arm),
        prev = kickPose(r.arm + dt);
      const gap = (a.x - r.x) * r.side;
      // Target body half width plus 12 cm of arcade tolerance.
      const reach = kick
        ? Math.max(prev.reach, boot.reach) + 0.35 + 0.12
        : [0, 1.46, 0, 1.5, 2.1][r.attack];
      const valid =
        gap > 0 &&
        gap <= reach &&
        (!kick ||
          (!r.pose &&
            !r.trick &&
            !r.wing &&
            Math.abs(a.s - r.s - boot.forward) < 0.78 &&
            Math.abs(
              deck(a.s, a.x) + a.h + 0.85 - deck(r.s, r.x) - r.h - boot.height
            ) < 0.72)) &&
        !r.finish &&
        !r.crash &&
        !a.crash &&
        !protectedFromAttack(a) &&
        !a.finish &&
        Math.abs(r.s - a.s) < 1.12 &&
        Math.abs(deck(a.s, a.x) + a.h - deck(r.s, r.x) - r.h) < 1.4;
      if (!kick || valid || r.arm <= 0.2 || gap <= 0) r.aim = -1;
      return { r, a, valid };
    });
  for (const { r, a, valid } of strikes)
    if (valid) {
      award(r, r.attack * 50, false);
      upgrade(r);
      cue(r.i, "hit", a.i);
      cue(r.i, ["", "punch", "kick", "hip", "stick"][r.attack]);
    }
  for (const { r, a, valid } of strikes)
    if (valid && !a.crash) {
      const force =
        [0, 2.4, 4.2, 5.2, 8][r.attack] +
        Math.abs(a.dx) * 0.42 +
        Math.abs(a.weight) * 1.5 +
        (a.h ? 2 : 0) +
        a.stagger * 6 +
        Math.max(0, -r.side * a.dx) * 0.25;
      a.dx = r.side * Math.min(9, force);
      if (force >= 6.5) wreck(a);
      else {
        a.stagger = 0.42;
        a.v *= 1 - force * 0.035;
      }
    }
  const contacts = new Map<(typeof rs)[number], number>();
  for (const a of rs) {
    if (!a.crash) continue;
    for (const part of a.wreck) {
      const hit = wallHit(
        part.s,
        part.x,
        part.y - 0.45,
        part.s + part.v * dt,
        part.x + part.dx * dt,
        part.y + part.dy * dt - 19 * dt * dt - 0.45
      );
      if (hit) {
        part.s += part.v * dt * hit.t;
        part.x += part.dx * dt * hit.t;
        if (hit.front) part.v = 0;
        else {
          part.x =
            (hit.a === 438 ? 0 : split(part.s)) + hit.sign * (hit.w + 0.04);
          part.dx = hit.sign * Math.abs(part.dx) * 0.25;
          part.v *= 0.7;
        }
      } else {
        part.s += part.v * dt;
        part.x += part.dx * dt;
      }
      // Resolve the finite body extent against the blocking plane. Rebound
      // back along the approach, never carry through the deck.
      if (part.kind === "front") {
        const clearance = part === a.wreck[0] ? 0.84 : 1.06;
        part.s = Math.min(
          part.s,
          a.resetS - clearance * (1 - Math.exp(-22 * (1.35 - a.crash + dt)))
        );
      }
      part.dy -= 19 * dt;
      part.y += part.dy * dt;
      part.angle += part.spin * dt;
      const floor = slope(part.s) + deck(part.s, part.x) + 0.45;
      if (part.y < floor) {
        part.y = floor;
        part.dy = part.dy < -1.3 ? Math.abs(part.dy) * 0.31 : 0;
        part.dx *= 0.84;
        part.v *= 0.87;
        part.spin *= 0.87;
        if (part.kind && Math.abs(part.dy) < 1.3)
          part.settledTilt += (1 - part.settledTilt) * 0.19;
      }
      if (Math.abs(part.x) > trackLimit(part.s))
        part.dx = -Math.sign(part.x) * 3;
      if (part === a.wreck[0]) {
        // Send a short pelvis history so visual constraints consume the same
        // fixed ticks even when snapshots arrive three ticks apart.
        const path = (part.path ??= []);
        path.push([
          Math.round((1.35 - a.crash) * 60),
          part.s,
          part.x,
          part.y,
          part.angle,
          part.settledTilt ?? 0,
        ]);
        if (path.length > 8) path.shift();
      }
      if (part.spent || part.harmless) continue;
      let target: (typeof rs)[number] | undefined,
        strongest = 0;
      for (const b of rs) {
        if (b === a || b.crash || b.finish || b.guard || b.wing) continue;
        const ds = b.s - part.s,
          dx = b.x - part.x,
          dy = slope(b.s) + deck(b.s, b.x) + b.h + 0.82 - part.y;
        if ((ds / 1.16) ** 2 + (dx / 0.76) ** 2 + (dy / 0.94) ** 2 > 1)
          continue;
        const closing =
          ((part.v - b.v) * ds +
            (part.dx - b.dx) * dx +
            (part.dy - b.vy) * dy) /
          Math.max(0.15, Math.hypot(ds, dx, dy));
        if (closing > strongest) {
          strongest = closing;
          target = b;
        }
      }
      if (target && strongest > 1.8) {
        contacts.set(target, Math.max(contacts.get(target) || 0, strongest));
        part.spent = true;
        part.v *= 0.54;
        part.dx *= 0.45;
        part.dy *= 0.4;
        part.spin *= 0.48;
      }
    }
  }
  for (const [b, impact] of contacts) {
    if (impact > 8) {
      b.v *= 0.74;
      wreck(b);
    } else {
      b.stagger = 0.3;
      b.v *= 0.94;
    }
  }
  for (const a of rs)
    for (const b of rs) {
      if (
        a.i >= b.i ||
        a.finish ||
        b.finish ||
        a.crash ||
        b.crash ||
        a.guard ||
        b.guard ||
        Math.abs(a.s - b.s) > 1.25 ||
        Math.abs(a.x - b.x) > 0.76 ||
        Math.abs(deck(a.s, a.x) + a.h - deck(b.s, b.x) - b.h) > 0.9
      )
        continue;
      const push = Math.sign(a.x - b.x || 1) * 1.3;
      a.dx += push;
      b.dx -= push;
    }
  for (const r of rs) {
    const i = r.i,
      bot = i >= g.humans,
      k = bot ? 0 : keys[i] || 0,
      release = k & 131072 ? 0 : r.key & ~k,
      press = k & ~r.key;
    if (k & 131072) r.charge = 0;
    r.key = k;
    if (r.finish) {
      // Keep race distance immutable. Run a private coast for this rider only.
      const step = dt * (r.outro < 0.75 ? 0.48 : 1);
      r.outro += dt;
      const before = r.s + r.roll;
      r.roll += r.v * step;
      if (r.h > 0) {
        r.h +=
          slope(before) - slope(r.s + r.roll) + r.vy * step - 8 * step * step;
        r.vy -= 16 * step;
        r.trick = Math.max(0, r.trick - step);
        if (!(keys[i] & 30720)) r.pose = 0;
      }
      if (r.h <= 0) {
        if (!r.settled) {
          r.settled = r.outro;
          r.missed = !!(r.pose || r.trick || Math.abs(r.pitch) > 0.91);
          if (!r.missed) {
            settle(r);
          } else {
            const time = r.finish;
            r.finish = 0;
            wreck(r, "bail");
            r.finish = time;
            for (const part of r.wreck) {
              part.s += r.roll;
              part.y += slope(r.s + r.roll) - slope(r.s);
            }
          }
          r.pending = r.pose = r.turn = r.trick = r.pitch = r.vy = r.h = 0;
        }
        r.v = Math.max(0, r.v - 18 * step);
        if (r.crash) r.crash = Math.max(0, r.crash - step);
      }
      continue;
    }
    r.downgrade = Math.max(0, r.downgrade - dt);
    r.burn = Math.max(0, r.burn - dt);
    r.arm = Math.max(0, r.arm - dt);
    r.cd -= dt;
    r.stagger = Math.max(0, r.stagger - dt);
    r.guard = Math.max(0, r.guard - dt);
    r.land = Math.max(0, r.land - dt);
    r.boost -= dt;
    if (r.crash > 0) {
      r.crash -= dt;
      if (r.crash <= 0) {
        // Choose a clear lower lane before the face, including manual resets.
        if (
          r.resetS >= 559 &&
          r.resetS < 564 &&
          Math.abs(r.resetX - split(564)) < 5.6
        ) {
          const near = Math.sign(r.resetX - split(564)) || -1;
          let found = false;
          for (let back = 0; back <= 9 && !found; back++) {
            const d = Math.min(563, r.resetS) - back;
            for (const sign of [near, -near]) {
              const x = split(d) + sign * 6;
              if (
                Math.abs(x) > trackLimit(d) - 0.5 ||
                rs.some(
                  (b) =>
                    b !== r &&
                    !b.finish &&
                    Math.abs(b.s - d) < 2.5 &&
                    Math.abs(b.x - x) < 1.3
                )
              )
                continue;
              r.resetS = d;
              r.resetX = x;
              found = true;
              break;
            }
          }
          if (!found) {
            r.crash = dt;
            continue;
          }
        }
        r.crash = 0;
        r.quick = false;
        r.burn = 0;
        r.s = r.resetS;
        r.x = r.resetX;
        r.wreck = [];
        r.dx = 0;
        r.guard = 3;
        r.v = 7;
        cue(i, "recover");
      }
      continue;
    }
    if (press & 128) {
      r.save = false;
      wreck(r, "reset");
      continue;
    }
    pedal(r, k, press, release, dt * 60);
    if (!r.h && !r.land && !r.wing)
      r.trickCharge = Math.max(0, r.trickCharge - 0.25 * dt * 60);
    let old = r.s,
      oldX = r.x,
      floor = deck(old, r.x);
    let turn = (curve(old + 4) - 2 * curve(old) + curve(old - 4)) / 16;
    let steer = bot
      ? clamp(
          (3.7 * Math.sin(old / 35 + i * 5) +
            (i % 2 ? 1 : -1) * split(old) -
            r.x) *
            0.65,
          -1,
          1
        )
      : Number(!!(k & 2)) - Number(!!(k & 1));
    let off = Math.abs(Math.abs(r.x) - split(old)) > 5.5;
    const draft = rs.some(
      (a) => a.s > old + 1 && a.s < old + 9 && Math.abs(a.x - r.x) < 1.4
    );
    const speed =
      (bot
        ? 20.5 -
          (Math.abs(turn) > 0.018 ? 3 : 0) +
          2 * Math.sin(i * 17) +
          Math.cos(old / 28 + i)
        : k & 8
          ? 6
          : r.sprint
            ? 29
            : k & 4
              ? 22
              : 16) +
      (r.boost > 0 ? 9 : 0) +
      (draft ? 2 : 0) +
      (split(old) > 3 && r.x > 2 ? 4 : 0);
    r.weight += ((k & 1024 ? 1 : 0) - (k & 512 ? 1 : 0) - r.weight) * dt * 10;
    if (!off && !r.h && !r.wing)
      r.v += clamp(-grade(old) - 0.12, -0.45, 0.6) * 8 * dt;
    if (!r.h || r.wing)
      r.v += ((off && !r.wing ? 10 : speed) - r.v) * dt * (k & 8 ? 3 : 0.8);
    r.dx +=
      (steer * (k & 8 ? 13 : 8) - turn * (bot ? 0 : 105) - r.dx) *
      dt *
      (r.h ? 2 : 7);
    // Carry a rider along the chosen branch as it opens and closes.
    const delta = split(old + r.v * dt) - split(old);
    if (
      delta > 0 ||
      Math.abs(r.x) > split(old) * 0.55 ||
      (old >= 564 && old <= 592 && Math.abs(oldX - split(old)) < 5.9)
    )
      r.x += Math.sign(r.x || 1) * delta;
    r.x += r.dx * dt;
    const edge = trackLimit(old + r.v * dt);
    if (Math.abs(r.x) > edge) {
      r.x = Math.sign(r.x) * edge;
      r.dx = -Math.sign(r.x) * 0.8;
      r.v *= 1 - dt * 0.42;
    }
    if (!r.h && !r.wing)
      r.cadence += dt * Math.min(11, r.v * 0.57) * (k & 8 ? 0 : 1);
    r.s += r.v * dt;
    let surface = deck(r.s, r.x);
    const base = slope(old) + floor + r.h;
    const hit = wallHit(
      old,
      oldX,
      base,
      r.s,
      r.x,
      base + r.vy * dt - 8 * dt * dt,
      0.34
    );
    if (hit && !r.wing) {
      if (hit.front) {
        r.s = old + (r.s - old) * hit.t;
        r.x = oldX + (r.x - oldX) * hit.t;
        r.h = Math.max(0, base + r.vy * dt * hit.t - slope(r.s));
        wreck(r, "wall");
        continue;
      }
      // Resolve only the component into the local face, preserving tangential travel.
      const bend = hit.a === 438 ? 0 : split(r.s) - split(old);
      const closing = Math.max(0, (-hit.sign * (r.x - oldX - bend)) / dt);
      r.x = (hit.a === 438 ? 0 : split(r.s)) + hit.sign * (hit.w + 0.001);
      r.dx = 0;
      // Subtracting branch coordinates can round a threshold slide into a crash.
      const limit = 5.5 - 1.1 * Math.abs(r.weight);
      if (!r.guard && closing > limit + 1e-9) {
        r.dx = hit.sign * closing * 0.48;
        wreck(r, "wall", closing);
        for (const part of r.wreck)
          part.dx = hit.sign * Math.max(1.2, Math.abs(part.dx));
        r.resetX = (hit.a === 438 ? 0 : split(r.s)) + hit.sign * (hit.w + 0.42);
        continue;
      }
      surface = 0;
    }
    if (
      !r.guard &&
      palms.some(
        ([d, x]) => old < d && r.s >= d && Math.abs(r.x - x) < 0.64 && r.h < 4
      )
    ) {
      wreck(r, "tree");
      r.resetX = 0;
      continue;
    }
    if (lava(r.s, r.x) && r.h < 0.15 && !r.guard) {
      wreck(r, "burn");
      r.burn = 1.35;
      r.resetX = 0;
      continue;
    }
    const axle = (sign: number) => {
      const d = r.s + sign * 0.56,
        z = deck(d, r.x);
      return (
        slope(d) - slope(r.s) + (Math.abs(z - surface) < 0.4 ? z - surface : 0)
      );
    };
    const f = axle(1),
      back = axle(-1);
    r.fork += (clamp(f + back + r.land * 0.38, -0.055, 0.12) - r.fork) * 0.35;
    r.rear += (clamp(f + back + r.land * 0.28, -0.055, 0.11) - r.rear) * 0.21;
    if (!r.h && floor > surface + 0.5) {
      r.vy = grade(old) * r.v || -0.001;
      r.air = 0;
    }

    if (!r.h && !r.wing) {
      if (k & 16) r.charge = Math.min(1, r.charge + dt / 0.6);
      const lip = ramps.find(
        (d) =>
          old < d &&
          r.s >= d &&
          (d === 50 ||
            (d === 230
              ? r.x > 1
              : d >= 498 && d <= 592
                ? floor > 0
                : Math.abs(r.x - split(d)) < 3.6))
      );
      if (release & 16 || (lip && r.v > 9)) {
        const spring = release & 16 ? 3.6 + 4.4 * r.charge : 0;
        const launch = lip
          ? (lip === 50
              ? 0.23
              : lip === 592
                ? 0.54
                : lip === 548
                  ? 0.46
                  : 0.31) * r.v
          : 0;
        r.vy =
          grade(old - 0.7) * r.v +
          Math.max(spring, launch) +
          (lip && spring ? 1.8 : 0) +
          r.weight;
        r.air = r.charge = 0;
        cue(i, "jump");
      }
    }
    if (!r.wing && !(r.s >= 2120 && r.s < 2310) && (r.vy || r.h)) {
      r.h +=
        floor - surface + slope(old) - slope(r.s) + r.vy * dt - 8 * dt * dt;
      r.vy -= 16 * dt;
      r.pitch = 0.83 * r.weight;
      r.air += dt;
      function earn(name: string, idx: number, value: number) {
        r.combo += (r.combo ? " + " : "") + name;
        const repeats = r.repeats[idx] + r.attempts[idx]++;
        r.pending += Math.round(
          value * (idx === 8 ? 1 : Math.max(0.25, 1 - 0.25 * repeats))
        );
        if (idx > 8) r.rotations++;
        else r.posesDone++;
        if (r.combo.includes("+")) cue(i, "chain");
      }
      const code = (k >> 11) & 15;
      let pose = code
        ? 1 + Math.floor(Math.log2(code)) + (k & 32768 ? 4 : 0)
        : 0;
      if (pose === 8 && r.pose !== 8 && !signatureReady(r)) pose = 0;
      if (pose !== r.pose) {
        r.held = 0;
        r.creditedHold = false;
        r.pose = pose;
      }
      if (pose) {
        // Begin the animation immediately. Score only the first sustained
        // execution of each pose in this flight, including Signature.
        r.held += dt;
        if (r.held >= 0.1 - 1e-9 && !r.attempts[pose]) {
          r.creditedHold = true;
          earn(
            poses[pose],
            pose,
            [0, 100, 250, 300, 200, 350, 400, 450, 1000][pose]
          );
        }
        if (r.creditedHold && r.held > 0.15 + 1e-9) r.pending += 2;
      }
      if (press & 64 && !r.trick) {
        // Explicit PC rotations are independent of steering and pitch.
        const rotation = (k >>> 20) & 7;
        r.turn =
          [0, 1, -1, -2, 2][rotation] ||
          (k & 1 ? -2 : k & 2 ? 2 : k & 1024 ? -1 : 1);
        r.trick = 0.72;
        earn(
          Math.abs(r.turn) === 2
            ? "360"
            : r.turn < 0
              ? "BACKFLIP"
              : "FRONT FLIP",
          Math.abs(r.turn) === 2 ? 11 : r.turn < 0 ? 10 : 9,
          400
        );
      }
      if (r.trick) r.trick = Math.max(0, r.trick - dt);
      if (r.h <= 0) {
        const error = Math.abs(r.pitch + Math.atan(grade(r.s)) * 0.42);
        const impact = grade(r.s) * r.v - r.vy,
          touchdownPitch = r.pitch;
        r.h = r.vy = r.pitch = 0;
        if (r.pose || r.trick || (error > 0.91 && impact > 6)) {
          wreck(r, "bail", 0, Math.max(0.001, impact), touchdownPitch);
          continue;
        }
        settle(r);
        r.land = 0.27;
        r.v *=
          1 -
          clamp(
            (impact - 10) * 0.012 + Math.max(0, error - 0.25) * 0.36,
            0,
            0.42
          );
        cue(i, "land");
        if (
          coop &&
          i < g.humans &&
          rs
            .slice(0, g.humans)
            .some(
              (a) => a !== r && a.land > 0 && Math.abs(a.s - r.s) < 6 && !a.h
            )
        ) {
          r.boost = 2;
          cue(i, "sync");
        }
      }
    }
    if (r.s >= 2120 && r.s < 2310) {
      if (!r.wing) cue(i, "wings");
      clearChain(r);
      r.combo = "";
      r.wing = true;
      r.trick = 0;
      r.h = 9 * Math.sin(((r.s - 2120) * Math.PI) / 190);
      r.vy = 0;
    } else if (r.wing) {
      r.wing = false;
      r.h = 0;
      cue(i, "bike");
    }
    if (r.zone < sectors.length - 1 && Math.floor(r.s / summit.sectorLength) > r.zone) {
      r.zone++;
      cue(i, ["", "pad", "fork", "vent", "cool", "cliff"][r.zone]);
    }
    let p = r.pick * 90 + 60;
    if (r.s >= p) {
      r.pick++;
      if (
        Math.abs(r.x - (r.pick % 2 ? 2 : -2)) < 2 &&
        (!coop
          ? !rs.some(
              (a) =>
                a !== r &&
                a.pick >= r.pick &&
                a.s - p < 25 &&
                Math.abs(a.x - r.x) < 1
            )
          : true)
      ) {
        switch ((r.pick - 1) % 5) {
          case 0:
            upgrade(r);
            cue(i, "weapon");
            break;
          case 1:
            r.boost = 1;
            cue(i, "boost");
            break;
          case 2:
            award(r, 1000);
            cue(i, "points");
            break;
          case 3:
            r.lost = 0;
            r.save = true;
            cue(i, "save");
            break;
          default:
            r.stamina = 100;
            cue(i, "power");
        }
      }
    }
    if (coop && i < g.humans && press & 256 && r.ammo) {
      r.ammo--;
      for (let a of rs.slice(0, g.humans)) {
        a.boost = 2;
        if (a.crash > 0) a.crash = 0.01;
      }
      cue(-1, "burst");
    }
    if (old < 435 && r.s >= 435) {
      award(r, 200);
      cue(i, "gate");
    }
    const botAttack =
      bot &&
      old > 45 &&
      Math.floor((old + i * 29) / 215) < Math.floor((r.s + i * 29) / 215);
    if ((press & (32 | 262144 | 524288) || botAttack) && !r.wing && r.cd <= 0) {
      const tier = r.ammo ? r.tier : Math.min(4, r.tier),
        bottle = tier === 5;
      const directed = press & 262144 ? -1 : press & 524288 ? 1 : 0;
      const side = directed || (k & 1 ? -1 : k & 2 ? 1 : 0);
      const target = rs
        .filter(
          (a) =>
            a !== r &&
            !a.finish &&
            !a.crash &&
            !a.wing &&
            !protectedFromAttack(a) &&
            !(coop && i < g.humans && a.i < g.humans) &&
            (bottle
              ? (!directed || directed * (a.x - r.x) > 0) &&
                a.s > r.s + 1 &&
                a.s < r.s + 32 &&
                Math.abs(a.x - r.x) < 4 &&
                r.ammo > 0
              : Math.abs(a.s - r.s) < 1.9 &&
                Math.abs(a.h - r.h) < 1.4 &&
                Math.abs(a.x - r.x) < [0, 2.9, 3.3, 3.5, 4][tier] &&
                (!side || side * (a.x - r.x) > 0))
        )
        .sort(
          (a, b) =>
            Math.hypot(a.x - r.x, a.s - r.s) - Math.hypot(b.x - r.x, b.s - r.s)
        )[0];
      r.attack = tier;
      r.side = side || Math.sign((target?.x ?? r.x + 1) - r.x) || 1;
      r.arm = 0.42;
      r.cd = 1.1;
      if (bottle && target) {
        r.ammo--;
        g.shots.push({
          from: i,
          to: target.i,
          x: target.x,
          at: g.t,
          end: g.t + 0.86,
        });
        cue(i, "incoming", target.i);
      } else if (target) {
        r.aim = target.i;
      } else cue(i, "empty");
    }

    if (r.s >= g.end) {
      stopSprint(r);
      r.finish = g.t;
      r.dx = r.arm = r.stagger = 0;
      r.s = g.end;
      let first = rs.filter((a) => a.finish).length === 1;
      if (coop && first) cue(-1, i < g.humans ? "win" : "late");
      if (!coop) cue(i, first ? "win" : "late");
      let team = rs.slice(0, g.humans);
      if (
        coop &&
        !g.bonus &&
        i < g.humans &&
        team.every((a) => a.finish) &&
        g.t - Math.min(...team.map((a) => a.finish)) <= 20 + 1e-8
      ) {
        g.bonus = true;
        cue(-1, "bonus");
      }
    }
  }
  // Retain visual samples across network snapshots without delaying gameplay.
  for (const r of rs) {
    if (r.crash) r.poseTrail = "";
    else if (r.pose || r.poseTrail) {
      const trail = (r.poseTrail + r.pose).slice(-12);
      r.poseTrail = /^0+$/.test(trail) ? "" : trail;
    }
  }
  g.done = rs.every(
    (a) => a.finish > 0 && a.settled && a.outro - a.settled > 3.2 && !a.v
  );
}
