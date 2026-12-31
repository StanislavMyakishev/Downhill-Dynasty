import { clamp, tick, trackLimit } from "./sim.js";

// Only copy presentation fields from speculative physics. Rewards, contact,
// finish, combat and respawn always come from the authoritative packet.
export function motion() {
  const pending = [],
    history = [];
  let last,
    at,
    clock,
    lag = 80,
    jitter = 0,
    local,
    steps,
    baseTime;
  const stats = { ack: 0, error: 0, buffer: 50 };
  return {
    stats,
    input(seq, key, time) {
      pending.push({ seq, key, time });
      if (pending.length > 32) pending.shift();
    },
    ack(seq, now = performance.now()) {
      while (pending.length && pending[0].seq <= seq) {
        const edge = pending.shift();
        if (edge.seq === seq) {
          stats.ack = now - edge.time;
          lag = clamp(lag * 0.95 + 0.05 * stats.ack, 16, 200);
        }
      }
    },
    snapshot(g, now) {
      const prev = history.at(-1);
      if (prev) jitter = 0.85 * jitter + 0.15 * Math.abs(now - prev.now - 50);
      stats.buffer = clamp(55 + 2 * jitter, 55, 140);
      history.push({ g, now });
      if (history.length > 8) history.shift();
      local = null;
    },
    frame(g, id, received, now) {
      const dt = last ? (now - at) / 1000 : 0;
      if (dt > 0.25 || dt < 0) {
        last = null;
        local = null;
      }
      at = now;
      const age = clamp(now - received, 0, 100);
      const target = g.t + age / 1000;
      clock =
        !last || Math.abs(target - clock) > 0.25
          ? target
          : Math.min(
              g.t + 0.1,
              clock + clamp(target - clock, dt * 0.985, dt * 1.015)
            );
      const self = g.riders[id];
      if (g.t < 0 || g.done || now - received > 250) {
        last = null;
        return g;
      }
      if (!local) {
        local = structuredClone(history.at(-1)?.g ?? g);
        steps = 0;
        baseTime = received - lag;
      }
      const horizon = Math.min(18, Math.round((clock - g.t + lag / 1000) * 60));
      while (steps < horizon) {
        const t = baseTime + (++steps * 1000) / 60;
        const keys = local.riders
          .slice(0, g.humans)
          .map((r) => r.key & ~131072);
        for (const e of pending) if (e.time <= t) keys[id] = e.key;
        tick(local, keys);
      }
      const sample = clock - stats.buffer / 1000;
      const hi = history.findIndex((f) => f.g.t >= sample);
      const a = history[hi < 0 ? history.length - 1 : Math.max(0, hi - 1)]?.g;
      const b = history[hi]?.g ?? a;
      const u =
        a && b && b.t > a.t ? clamp((sample - a.t) / (b.t - a.t), 0, 1) : 1;
      const riders = g.riders.map((r, i) => {
        if (r.finish || r.crash) return r;
        if (i !== id) {
          const l = a?.riders[i],
            h = b?.riders[i];
          if (!l || !h || l.crash || h.crash || Math.abs(l.s - h.s) > 6)
            return r;
          const out = { ...r };
          for (const k of [
            "s",
            "x",
            "dx",
            "h",
            "pitch",
            "v",
            "cadence",
            "weight",
          ])
            out[k] = l[k] + (h[k] - l[k]) * u;
          return out;
        }
        const p = local.riders[id],
          old = last?.[id];
        // A speculative impact is not an authoritative fall. Ease back to
        // the confirmed approach instead of switching the camera instantly.
        const source = p.crash || p.finish || self.stagger ? self : p;
        const out = { ...r };
        for (const k of [
          "s",
          "x",
          "dx",
          "h",
          "pitch",
          "v",
          "vy",
          "charge",
          "cadence",
          "weight",
          "pose",
          "poseTrail",
          "trick",
          "turn",
          "air",
        ])
          out[k] = source[k];
        if (old && !old.crash && dt > 0) {
          const forward = old.s + old.v * dt,
            side = old.x + old.dx * dt;
          stats.error = Math.hypot(forward - source.s, side - source.x);
          if (stats.error < 10) {
            const mix = 1 - Math.exp(-32 * dt);
            out.s = Math.max(old.s, forward + (source.s - forward) * mix);
            // Bound correction separately from physical steering. Forward
            // packet jitter must never amplify side-to-side movement.
            const response = 1 - Math.exp(-37 * dt);
            out.dx = old.dx + clamp((source.dx - old.dx) * response, -125 * dt, 125 * dt);
            const travel = old.x + out.dx * dt;
            out.x = travel + clamp((source.x - travel) * mix, -6 * dt, 6 * dt);
          }
        }
        const edge = trackLimit(out.s);
        out.x = clamp(out.x, -edge, edge);
        return out;
      });
      last = riders;
      return { ...g, t: clock, riders, cameraDelta: clamp(dt, 0, 0.1) };
    },
  };
}
