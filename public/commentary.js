import { ramps, slope, split } from "./sim.js";

const reactions = {
  count: "intro",
  go: "launch",
  jump: "jump2",
  land: "land2",
  bail: "crash",
  wall: "crash",
  reset: "crash",
  recover: "back",
  hit: "smack",
  throw: "attack",
  graze: "graze2",
  boost: "boost2",
  wings: "glide",
  bike: "ground",
  pad: "dome",
  fork: "rock",
  vent: "hot",
  cool: "forest",
  cliff: "sea",
  burst: "team",
  win: "victory",
  late: "finish",
};
const finals = ["victory", "finish", "bonus"];
export function commentator() {
  let pending,
    previousRank,
    trick = false,
    flip = 0,
    quiet = 0,
    lastAction = -Infinity;
  let gapUntil = 0;
  const history = new Map();
  function offer(key, priority, now, lifetime = 1.5, cooldown = 4) {
    if (now - (history.get(key) ?? -Infinity) < cooldown) return;
    if (!pending || pending.expires < now || pending.priority <= priority)
      pending = { key, priority, expires: now + lifetime };
  }
  function event(k, now) {
    if (k === "incoming") return;
    const key = reactions[k] || k;
    const important =
      finals.includes(key) || ["intro", "launch", "crash"].includes(key);
    const priority = important
      ? 10
      : ["glide", "ground", "smack", "team", "sync"].includes(key)
        ? 8
        : ["jump2", "land2", "back"].includes(key)
          ? 5
          : 6;
    offer(key, priority, now, key === "jump2" ? 0.32 : 1.65, important ? 0 : 4);
  }
  function step(g, id, keys, now, busy) {
    const r = g.riders[id];
    if (pending && pending.expires < now) pending = null;
    if (r.crash) trick = false;
    if (g.t >= 0 && !g.done && !r.finish && !r.crash) {
      const rank = 1 + g.riders.filter((a) => a.s > r.s).length;
      if (previousRank !== undefined && rank !== previousRank && g.t > 2)
        offer(
          rank < previousRank ? (rank === 1 ? "first" : "overtake") : "lost",
          4,
          now,
          1,
          9,
        );
      previousRank = rank;
      if (r.trick && !trick)
        offer(++flip % 2 ? "flip" : "flip2", 9, now, 0.85, 0);
      trick = !!r.trick;
      if (keys & 15 || r.sprint || r.h || r.boost > 0) lastAction = now;
      if (!busy && !pending && now >= gapUntil) {
        const { s, x, v } = r,
          nearby = g.riders.filter(
            (a) => a !== r && !a.finish && Math.abs(a.s - s) < 5,
          );
        const choose = (key, priority = 2, delay = 15) =>
          offer(key, priority, now, 0.25, delay);
        if (r.wing) choose("air", 4);
        else if (!r.h) {
          if (keys & 4 || r.sprint) {
            choose("spin");
            choose("pedal");
          }
          if (v > 23) {
            choose("speed");
            choose("fast");
          }
          if (keys & 1) choose("left", 3);
          if (keys & 2) choose("right", 3);
          if (keys & 8) {
            choose("slow", 3);
            choose("brake", 3);
          }
          if (nearby.length > 2) choose("pack");
          if (nearby.some((a) => Math.abs(a.x - x) < 1.5)) choose("close");
          if (
            g.riders.some(
              (a) => a.s > s + 1 && a.s < s + 9 && Math.abs(a.x - x) < 1.4,
            )
          )
            choose("draft2");
          if (s < 110) choose("summit", 3, 120);
          if (slope(s) - slope(s + 22) > 9) {
            choose("steep", 3);
            choose("drop", 3);
          }
          if (Math.abs(Math.abs(x) - split(s)) > 5.5) {
            choose("dirt", 4);
            choose("edge", 4);
          }
          if (
            ramps.some(
              (d) => d > s + 12 && d < s + 48 && Math.abs(x - split(d)) < 3.6,
            )
          )
            choose("ramp", 4);
          if (g.end > 500 && s > 420 && s < 495) choose("branch", 4);
          // Leave room for the punchline before the finish call interrupts.
          if (g.end - s < 85 && g.end - s > Math.max(30, v * 2.1))
            choose("home", 4);
        }
        if (g.end - s < Math.max(12, v * 1.65)) {
          pending = null;
          return;
        }
        if (now - lastAction > 3 && (!pending || pending.priority < 3))
          choose("quiet" + ((quiet++ % 10) + 1), 2, 0);
        if (!pending) choose("quiet" + ((quiet++ % 10) + 1), 1, 0);
      }
    }
    if (!pending || ((busy || now < gapUntil) && pending.priority < 10)) return;
    const { key } = pending;
    pending = null;
    if ((r.finish || g.done) && !finals.includes(key)) return;
    history.set(key, now);
    gapUntil = now + 0.25;

    return key;
  }
  return { event, step };
}
