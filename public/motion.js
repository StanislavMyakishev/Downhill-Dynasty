import { clamp, trackLimit } from "./sim.js";

// Presentation only. Server snapshots own contacts, actions and results.
export function motion() {
  let last, at, clock, pending = [];
  return {
    input(seq, key, time) {
      pending.push({seq, key, time});
      if (pending.length > 32) pending.shift();
    },
    ack(seq) {
      while (pending.length && pending[0].seq <= seq) pending.shift();
    },
    frame(g, id, received, now) {
      const age = clamp((now - received) / 1000, 0, .1);
      const dt = last ? (now - at) / 1000 : 0;
      if (dt > .25 || dt < 0) last = null;
      at = now;
      // Phase-lock to server time without stepping the camera backwards.
      const target = g.t + age;
      clock = !last || Math.abs(target - clock) > .25 ? target :
        Math.min(g.t + .1, clock + clamp(target - clock, dt * .85, dt * 1.15));
      const elapsed = clamp(clock - g.t, 0, .1);
      const riders = g.riders.map((r, i) => {
        const old = last?.[i];
        if (g.t < 0 || r.finish || r.crash || g.done) return r;
        let s = Math.min(g.end, r.s + r.v * elapsed);
        let x = r.x + r.dx * elapsed, dx = r.dx;
        // Replay only unacknowledged steering. Cap the preview near obstacles.
        if (i === id && pending.length && !r.stagger) {
          let offset = 0;
          for (let j = 0; j < pending.length; j++) {
            const {key,time} = pending[j];
            const end = pending[j+1]?.time ?? now;
            let left = (end - Math.max(time, now - 240)) / 1000;
            const steer = Number(!!(key & 2)) - Number(!!(key & 1));
            while (left > 0) {
              const step = Math.min(left, 1/60);
              dx += (steer * (key & 8 ? 13 : 8) - dx) * step * (r.h ? 2 : 7);
              offset += dx * step;
              left -= step;
            }
          }
          x = r.x + clamp(offset, -1.25, 1.25);
        }
        let h = r.h;
        if (old && !old.crash && Math.abs(old.s - s) < 5 && Math.abs(old.x - x) < 3) {
          const mix = 1 - Math.exp(-32 * dt);
          const forward = old.s + r.v * dt;
          s = Math.min(g.end, forward + (s - forward) * mix);
          x = old.x + (x - old.x) * mix;
          dx = old.dx + (dx - old.dx) * mix;
          h = old.h + (h - old.h) * mix;
        }
        const edge = trackLimit(s);
        return {...r, s, x:clamp(x,-edge,edge), dx, h};
      });
      last = riders;
      return {...g, t:clock, riders};
    }
  };
}
