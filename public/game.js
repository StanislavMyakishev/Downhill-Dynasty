import { decode } from "./decoder.js";
import { unpack } from "./stream.js";
import { hotkey, monitor, packet, serverRate } from "./performance.js";
import { quality } from "./view.js";
import { coach } from "./lessons.js";
import { training } from "./training.js";
import { keyboard } from "./keyboard.js";
import { setupGuide } from "./guide.js";
import { instruments } from "./instruments.js";
import { draw } from "./view.js";
import { tick, race, sectors, summit } from "./sim.js";
const $ = (n) => document.getElementById(n),
  menu = $("menu"),
  msg = $("msg"),
  ctx = $("hud").getContext("2d");

for (const { label, end } of summit.events)
  $("course").add(new Option(label, String(end)));

let g = race(),
  id = 0,
  key = 0,
  socket,
  host = false,
  roomReady = false,
  connected = 0,
  seq = 0,
  subtitleTimer,
  lastSay = -9,
  prev = performance.now(),
  acc = 0,
  mask = 0;
import { commentator } from "./commentary.js";
let announcer,
  captionUntil = 0;
function playLine(k) {
  if (!Array.isArray(cues[k])) return;
  const [zh, en] = cues[k];
  clearTimeout(subtitleTimer);
  $("sub").innerText = zh + "\n" + en;
  captionUntil = performance.now() / 1000 + Math.max(0.7, zh.length * 0.09);
  subtitleTimer = setTimeout(
    () => ($("sub").innerText = ""),
    live ? 2300 : 2000
  );
  narrate(k);
}
function say(k) {
  if (k === "wall" || k === "reset") k = "bail";
  if (live) {
    impact(k === "graze" ? "hit" : k);
    announcer.event(k, performance.now() / 1000);
    return;
  }
  if (k === "incoming") return;
  if (k === "graze") {
    impact("hit");
    return;
  }
  impact(k);
  const [zh] = cues[k] || [];
  if (
    !zh ||
    (g.t - lastSay < 1.6 &&
      !["win", "bonus", "late", "hit", "wings", "count"].includes(k))
  )
    return;
  lastSay = g.t;
  playLine(k);
}
import { motion } from "./motion.js";
let presentation = motion();
let previousSnapshot,
  receivedAt = 0;
function visualState() {
  if (!socket || !previousSnapshot) return g;
  const u = Math.min(1, (performance.now() - receivedAt) / 50);
  if (u >= 1) return g;
  return {
    ...g,
    riders: g.riders.map((r, i) => {
      const old = previousSnapshot.riders[i];
      if (
        old &&
        !old.crash &&
        !r.crash &&
        (old.poseTrail || r.poseTrail || old.trick || r.trick)
      ) {
        const visual = { ...r, previousTrail: old.poseTrail, blend: u };
        if (old.trick && (!r.trick || r.trick <= old.trick)) {
          visual.turn = old.turn;
          visual.trick = old.trick * (1 - u) + r.trick * u;
        } else if (r.trick) visual.trick = 0.72 * (1 - u) + r.trick * u;
        return visual;
      }
      if (
        !old?.crash ||
        !r.crash ||
        r.crash > old.crash ||
        old.wreck.length !== r.wreck.length
      )
        return r;
      return {
        ...r,
        crash: old.crash + (r.crash - old.crash) * u,
        wreck: r.wreck.map((part, j) => {
          const copy = { ...part };
          for (const k of ["s", "x", "y", "angle", "settledTilt"])
            copy[k] = old.wreck[j][k] * (1 - u) + part[k] * u;
          // Do not feed the limb solver future pelvis samples.
          if (part.path) {
            const start = old.wreck[j].path?.at(-1)?.[0] ?? 0;
            const end = part.path.at(-1)?.[0] ?? start;
            copy.path = part.path.filter(([n]) => n <= start + (end - start) * u + 1e-6);
          }
          return copy;
        }),
      };
    }),
  };
}
function begin(state) {
  previousSnapshot = null;
  presentation = motion();
  receivedAt = performance.now();
  g = state;
  acc = 0;
  keyboardInput.clear();
  board.hidden = true;
  pause.close();
  $("guide").close();
  pedals.length = 0;
  key = 0;
  menu.hidden = true;
  seq = 0;
  mask = 0;
  lastSay = -9;
  unlock();
  announcer = commentator();
  stopVoice();
  captionUntil = 0;
  if (!trainer.active) say("count");
  else {
    clearTimeout(subtitleTimer);
    $("sub").innerText = "";
    prev = performance.now();
  }
  teach = !trainer.active && !socket && showTips ? coach(keyboardInput) : null;
  $("lesson").hidden = true;
}
$("options").hidden = false;
$("mix").hidden = false;
msg.innerText = "";
$("solo").onclick = () => begin(race("solo", 1, +$("course").value));
let generation = 0,
  inputSeq = 0,
  lastUpdate = 0;
setInterval(() => {
  // Lobbies are event-driven. Only a running race has a continuous snapshot stream.
  if (restoring || !socket || !menu.hidden || socket.readyState !== 1) return;
  if (performance.now() - lastUpdate > 4500)
    socket.close(4006, "Connection lost. Create a new room.");
}, 500);
function roomSend(action) {
  if (action.seq && socket?.readyState === 1)
    presentation.input(action.seq, action.key, performance.now());
  if (!restoring && socket?.readyState === 1)
    socket.send(JSON.stringify({ ...action, generation }));
}
let seat,
  roomId,
  retryUntil = 0,
  restoring = false;
function connect(mode, join, access, resume) {
  if (socket) return;
  if (!resume) {
    seat = null;
    retryUntil = 0;
  }
  restoring = !!resume;
  inputSeq = 0;
  $("options").hidden = true;
  msg.innerText = "CONNECTING…";
  socket = new WebSocket(
    (location.protocol === "https:" ? "wss://" : "ws://") + location.host
  );
  const client = socket;
  const timeout = setTimeout(
    () => disconnect({ reason: "Connection timed out. Try again." }),
    15000
  );
  socket.onopen = () =>
    socket.send(
      JSON.stringify({
        protocol: 51,
        compact: 1,
        resume,
        gzip: true,
        access,
        mode,
        join,
        end: +$("course").value,
      })
    );
  let serial;
  client.binaryType = "arraybuffer";
  socket.onmessage = ({ data }) => {
    packet(data.byteLength ?? data.length);
    let parsed;
    try {
      parsed = decode(data);
    } catch {
      return disconnect({code:4006,reason:"Invalid room update"});
    }
    receive(parsed);
  };
  function receive(m) {
    clearTimeout(timeout);
    if (m.denied) return disconnect({ code: m.denied, reason: m.reason });
    serverRate(m.hz);
    if (m.delta) {
      if (serial + 1 !== m.serial)
        return disconnect({ code: 4006, reason: "Missing update" });
      m.g = unpack(m.delta, g);
    }
    serial = m.serial;
    if (m.seat) seat = m.seat;
    if (m.id) roomId = m.id;
    retryUntil = 0;
    lastUpdate = performance.now();
    presentation.ack(m.ack);
    generation = m.generation;
    id = m.i;
    host = id === m.host;
    roomReady = m.ready;
    connected = m.n;
    if (m.g) {
      if (restoring || !menu.hidden || m.g.t < g.t - 1) begin(m.g);
      else {
        previousSnapshot = g;
        receivedAt = performance.now();
        g = m.g;
      }
      restoring = false;
      presentation.snapshot(m.g, lastUpdate);
      return;
    }
    $("options").hidden = true;
    $("room").hidden = false;
    $("start").disabled = !host || !roomReady;
    $("invite").value = location.origin + "/#room=" + m.id;
    msg.innerText =
      m.mode.toUpperCase() +
      " • " +
      m.n +
      "/4 • " +
      m.end +
      " M · Invite expires in 10 min · 15 s race reconnect " +
      (!host ? " • WAITING FOR HOST" : "");
  }
  socket.onclose = disconnect;
  function disconnect(e) {
    clearTimeout(timeout);
    if (socket !== client) return;
    client.onopen = client.onmessage = client.onclose = null;
    client.close();
    if (seat && menu.hidden && [1006, 1001, 4006, 4000].includes(e.code)) {
      retryUntil ||= performance.now() + 15000;
      if (performance.now() + 600 < retryUntil) {
        restoring = true;
        clearInput();
        setTimeout(() => {
          if (socket === client) {
            socket = null;
            connect(mode, roomId, undefined, seat);
          }
        }, 500);
        return;
      }
    }
    restoring = false;
    msg.innerText = e.reason || "Disconnected";
    stopVoice();
    engine({ finish: true });
    pause.close();
    $("guide").close();
    clearInput();
    menu.hidden = false;
    delete menu.dataset.drawn;
    $("options").hidden = false;
    $("room").hidden = true;
    socket = null;
    id = 0;
    g = race();
    if (e.code === 4003) {
      const dialog = $("alphaKey");
      dialog.returnValue = "cancel";
      dialog.onclose = () => {
        const key = $("access").value.trim();
        $("access").value = "";
        if (dialog.returnValue === "host" && key) connect(mode, join, key);
      };
      dialog.showModal();
    }
  }
}
$("start").onclick = () => roomSend({ start: true });
$("copy").onclick = () => {
  $("invite").select();
  navigator.clipboard?.writeText($("invite").value);
};
$("leave").onclick = () => location.assign("/");
$("coop").onclick = () => connect("coop");
$("race").onclick = () => connect("race");
$("join").onclick = () => {
  let s = prompt("Invite link or room code");
  if (s) connect("", s.split("=").pop().trim());
};
let invite = new URLSearchParams(location.hash.slice(1)).get("room");
if (invite) {
  history.replaceState(null, "", location.pathname);
  connect("", invite);
}
const keyboardInput = keyboard();
const guideUI = setupGuide(keyboardInput);
const pause = $("pauseBox"),
  board = $("board");
const trainer = training(keyboardInput, begin, clearInput);
let teach = null,
  showTips = true;
try {
  showTips = localStorage.getItem("dynasty.tips") !== "done";
} catch {}
function setTips(enabled) {
  showTips = enabled;
  teach = enabled ? coach(keyboardInput) : null;
  $("lesson").hidden = true;
  $("tipsToggle").textContent = enabled ? "SKIP TUTORIAL" : "RESTART TUTORIAL";
  try {
    localStorage.setItem("dynasty.tips", enabled ? "on" : "done");
  } catch {}
}
$("skipTips").onclick = () => setTips(false);
$("tipsToggle").onclick = () => setTips(!showTips);
function clearInput() {
  pedals.length = 0;
  pedals.push(131072);
  keyboardInput.clear();
  key = 0;
  board.hidden = true;
  if (socket?.readyState === 1 && menu.hidden) {
    roomSend({ key: 131072, seq: ++inputSeq });
    mask = 0;
    pedals.length = 0;
  }
}
function openPause() {
  clearInput();
  $("pauseTitle").textContent = socket ? "RACE MENU" : "PAUSED";
  $("pauseInfo").textContent = socket
    ? "Online race continues. Your controls are released."
    : "Your run is paused. Resume when you’re ready.";
  $("restart").hidden = !!socket;
  $("restart").textContent = trainer.active ? "RETRY JUMP" : "RESTART SOLO";
  $("tipsToggle").hidden = !!socket || trainer.active;
  $("tipsToggle").textContent = showTips ? "SKIP TUTORIAL" : "RESTART TUTORIAL";
  if (!socket) {
    stopVoice();
    engine({ finish: true });
  }
  pause.showModal();
  $("resume").focus();
}
function resume() {
  pause.close();
  prev = performance.now();
  acc = 0;
}
$("resume").onclick = resume;
$("restart").onclick = () => {
  if (trainer.active) trainer.start();
  else if (!socket) begin(race("solo", 1, g.end));
};
$("exitRace").onclick = () => location.assign("/");
function standings() {
  board.replaceChildren();
  const ordered = [...g.riders].sort((a, b) =>
    a.finish && b.finish
      ? a.finish - b.finish
      : a.finish
      ? -1
      : b.finish
      ? 1
      : b.s - a.s
  );
  ordered.forEach((r, i) => {
    const el = document.createElement("div"),
      name = document.createElement(r.i === id ? "strong" : "span");
    name.textContent =
      i + 1 + "　" + (r.i === id ? "YOU" : "RIDER " + (r.i + 1));
    el.append(
      name,
      r.finish ? r.finish.toFixed(2) + " s" : Math.floor(r.s) + " m"
    );
    board.append(el);
  });
}
const pedals = [];
function capturePedal(previous) {
  if ((previous ^ key) & 4 && menu.hidden && pedals.length < 32)
    pedals.push(key & 4);
}
function inputStep(next, trigger = false) {
  if (!pedals.length) return next;
  const edge = pedals.shift();
  return edge === 131072 ? edge : (next & ~4) | (trigger ? 4 : edge);
}
function syncKeys(now) {
  const previous = key;
  key = keyboardInput.read(now);
  capturePedal(previous);
}
onkeydown = (e) => {
  if ((e.code === "F3" || e.code === "F4") && hotkey(e)) return;
  if (guideUI.handle(e)) return;
  if ($("catalogue").open) {
    if (e.code === "Escape") {
      e.preventDefault();
      trainer.close();
    }
    return;
  }
  if (trainer.active && !pause.open && e.code === "Enter" && !e.repeat) {
    e.preventDefault();
    trainer.start();
    return;
  }
  if (e.code === "F1" || e.code === "Escape") {
    e.preventDefault();
    if (e.repeat) return;
    if (e.code === "F1") {
      if (menu.hidden && !pause.open) openPause();
      guideUI.open();
    } else if (pause.open) resume();
    else if (menu.hidden) openPause();
    return;
  }
  if (pause.open) return;
  if (menu.hidden && e.code === "Tab") {
    e.preventDefault();
    if (trainer.active) return;
    board.hidden = false;
    standings();
    return;
  }
  if (e.code === "KeyM" && !e.repeat) toggleVoice();
  if (!menu.hidden && e.target.closest("#mix")) return;
  if (e.code === "KeyP")
    $("world").style.imageRendering =
      $("world").style.imageRendering === "pixelated" ? "auto" : "pixelated";
  if (
    e.code === "Enter" &&
    g.riders[id].settled &&
    g.riders[id].outro - g.riders[id].settled > 2
  ) {
    if (!socket) $("solo").click();
    else if (host && roomReady) $("start").onclick();
  }
  if (!menu.hidden) {
    if (
      ["ArrowUp", "ArrowDown"].includes(e.code) &&
      e.target.tagName !== "SELECT"
    ) {
      const buttons = [
        ...menu.querySelectorAll("button:not(:disabled)"),
      ].filter((o) => o.offsetWidth);
      if (buttons.length) {
        e.preventDefault();
        const n = Math.max(0, buttons.indexOf(document.activeElement));
        buttons[
          (n + (e.code === "ArrowDown" ? 1 : -1) + buttons.length) %
            buttons.length
        ].focus();
      }
    } else if (
      e.code === "Enter" &&
      e.target === document.body &&
      !$("options").hidden
    )
      $("solo").click();
    return;
  }
  if (e.repeat) {
    if (!e.metaKey && !e.altKey) e.preventDefault();
    return;
  }
  if (e.metaKey || e.altKey) return;
  const now = performance.now();
  if (keyboardInput.press(e.code, !!g.riders[id]?.h, now)) {
    e.preventDefault();
    syncKeys(now);
  }
};
onkeyup = (e) => {
  if (e.code === "Tab") board.hidden = true;
  if (keyboardInput.release(e.code)) syncKeys(performance.now());
};
onblur = clearInput;
function label(text, x, y, size, color = "#fff", align = "center") {
  ctx.textAlign = align;
  ctx.font = "bold " + size + "px monospace";
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#111832";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
function hud() {
  ctx.clearRect(0, 0, 600, 448);
  let r = g.riders[id],
    sorted = [...g.riders].sort((a, b) => b.s - a.s || a.finish - b.finish);
  instruments(ctx, g, r, sorted);
  if (!r.finish && r.s > 100 && r.s % 150 < 42) {
    const rank = sorted.indexOf(r);
    const leader = sorted[rank - 1],
      next = sorted[rank + 1];
    ctx.fillStyle = "#10192bc9";
    ctx.fillRect(446, 38, 151, leader && next ? 49 : 25);
    if (leader)
      label(
        "↑ #" + rank + "   " + (leader.s - r.s).toFixed(1) + " m",
        520,
        56,
        14,
        "#fff"
      );
    if (next)
      label(
        "↓ #" + (rank + 2) + "   " + (r.s - next.s).toFixed(1) + " m",
        520,
        leader ? 78 : 56,
        14,
        "#d4f84d"
      );
  }
  if (r.charge)
    label("HOP " + Math.round(r.charge * 100) + "%", 300, 321, 15, "#ffdf55");
  if (g.t < 0.65) label("起点　/　KĪLAUEA", 300, 47, 18, "#ccd2f2");
  else if (r.burn > 0) label("LAVA!", 300, 128, 40, "#ff9232");
  else if (r.finish && (!r.settled || r.outro - r.settled < 2)) {
    label(
      r.missed
        ? "WIPEOUT"
        : r.settled
        ? r.bank
          ? "FINISH  +" + r.bank
          : "FINISH"
        : "LAND IT!",
      300,
      86,
      30,
      "#ffdb34"
    );
  } else if (r.finish) {
    ctx.save();
    ctx.translate(
      0,
      -310 * Math.max(0, 1 - (r.outro - r.settled - 2) * 2.7) ** 3
    );
    let winner = sorted[0],
      won = g.mode === "coop" ? winner.i < g.humans : winner === r;
    ctx.fillStyle = "#0a1634dc";
    ctx.fillRect(75, 95, 450, 184);
    label(won ? "VICTORY" : "FINISH", 300, 151, 46, "#ddff44");
    label(
      "#" +
        (sorted.indexOf(r) + 1) +
        "   " +
        r.finish.toFixed(2) +
        "s    " +
        r.score +
        " PTS",
      300,
      190,
      22
    );
    let done = g.riders
      .slice(0, g.humans)
      .every((a) => a.settled && a.outro - a.settled > 2);
    if (g.mode !== "coop") {
      label(
        r.missed
          ? "ROUGH LANDING"
          : r.bank
          ? "LANDED  +" + r.bank
          : "COURSE CLEAR",
        300,
        224,
        16,
        "#ffc54d"
      );
    }
    if (g.mode === "coop")
      label(
        g.bonus ? "TEAM BONUS +500" : done ? "NO BONUS" : "TEAM FINISH PENDING",
        300,
        223,
        18
      );
    label(
      socket && connected < 2
        ? "ROOM EMPTY  /  ESC FOR MENU"
        : !(socket ? roomReady : done)
        ? "WAITING FOR RIDERS"
        : host || !socket
        ? "ENTER  /  REMATCH"
        : "WAITING FOR HOST",
      300,
      260,
      17
    );
    ctx.restore();
  } else {
    const shot = !r.crash && g.shots?.find((s) => s.to === id);
    const recent = g.events
      .slice()
      .reverse()
      .find(
        ([, who, event, , when]) =>
          (who === id || (who === -1 && event === "burst")) &&
          g.t - when < 1.32 &&
          [
            "hit",
            "land",
            "boost",
            "pad",
            "gate",
            "jump",
            "burst",
            "save",
            "power",
            "points",
            "weapon",
          ].includes(event)
      );
    const notices = {
      save: r.save
        ? "QUICK MOUNT"
        : "SAVED" + (r.lost ? "  LOST " + r.lost : ""),
      power: "STAMINA FULL",
      points: "+1000 PTS",
      weapon: r.tier === 5 ? "BOTTLES FULL" : "RANK UP",
      hit: "命中  /  HIT",
      land: r.bank ? "BANK +" + r.bank : "平稳着陆",
      boost: "获得加速",
      burst: "团队加速  /  TEAM BOOST",
      pad: "天文台",
      gate: "检查点",
      jump: "腾空",
    };
    const text =
      socket && performance.now() - lastUpdate > 1500
        ? restoring
          ? "RECONNECTING…"
          : "NETWORK DELAY"
        : shot
        ? "⚠  DODGE  /  躲避"
        : r.stagger && !r.crash
        ? "失衡  /  STAGGER"
        : r.crash > 0
        ? (r.wreck?.[0]?.kind === "front" || r.wreck?.[0]?.kind === "side"
            ? "WALL WIPEOUT"
            : "WIPEOUT") +
          (r.lost ? "  LOST " + r.lost : "") +
          (r.downgrade ? "  RANK DOWN" : "")
        : r.trick
        ? Math.abs(r.turn) === 2
          ? "360"
          : r.turn < 0
          ? "BACKFLIP"
          : "FRONT FLIP"
        : r.wing
        ? "滑翔  /  GLIDE"
        : notices[recent?.[2]] || "";
    if (r.pose && !r.creditedHold)
      label(r.attempts[r.pose] ? "REPEAT · TRY A NEW POSE" : "HOLD…", 300, 103, 12, "#ffe249");
    if (r.pending)
      label(r.combo.slice(-42) + "  +" + r.pending, 300, 80, 13, "#ffe249");
    if (text) label(text, 300, 46, 18, shot ? "#ffdb5b" : "#c3d3f0");
    if (shot) {
      const x = shot.x < r.x ? 128 : 472;
      ctx.fillStyle = "#ff3517";
      ctx.beginPath();
      ctx.moveTo(x, 235);
      ctx.lineTo(x - 16, 260);
      ctx.lineTo(x + 16, 260);
      ctx.fill();
    }
    if (recent?.[2] === "hit" || recent?.[2] === "land")
      label(r.score + " PTS", 300, 79, 20, "#b6e190");
  }
}
function controls(pad) {
  let next = key | keyboardInput.read(performance.now());
  if (pad) {
    if (pad.buttons[11]?.pressed) next |= 65536;
    [14, 12, 15, 13, 10].forEach((b, i) => {
      if (pad.buttons[b]?.pressed) next |= 2048 << i;
    });
    if (pad.axes[1] < -0.35) next |= 512;
    if (pad.axes[1] > 0.35) next |= 1024;
    next |= pad.axes[0] < -0.2 ? 1 : pad.axes[0] > 0.2 ? 2 : 0;
    [7, 6, 0, 2, 1, 3, 5].forEach((b, i) => {
      if (pad.buttons[b]?.pressed) next |= 4 << i;
    });
  }
  return next;
}
function loop(t) {
  quality(monitor(t, presentation.stats, !!socket && menu.hidden));
  let dt = Math.min(0.35, (t - prev) / 1000);
  prev = t;
  if ((pause.open && !socket) || (trainer.active && trainer.stopped)) {
    requestAnimationFrame(loop);
    return;
  }
  if (!board.hidden) standings();
  const pad = pause.open ? null : navigator.getGamepads?.()[0];
  const next = controls(pad),
    trigger = pad?.buttons[7]?.pressed;
  if (!menu.hidden) {
    if (!menu.dataset.drawn) {
      draw(g, 0, true);
      menu.dataset.drawn = 1;
    }
    requestAnimationFrame(loop);
    return;
  }
  if (!socket) {
    acc += dt * (trainer.active ? trainer.speed : 1);
    while (acc >= 1 / 60) {
      const maskNow = inputStep(next, trigger);
      if (trainer.active) trainer.step(maskNow);
      else {
        tick(g, [maskNow]);
        if (teach) {
          const tip = teach(g, maskNow);
          if ($("tip").textContent !== tip) $("tip").textContent = tip;
          $("lesson").hidden = !tip || !board.hidden;
          if (g.riders[0].finish) setTips(false);
        }
      }
      acc -= 1 / 60;
    }
  } else if (!restoring && socket.readyState === 1) {
    do {
      const current = inputStep(next, trigger);
      if (current !== mask) roomSend({ key: current, seq: ++inputSeq });
      mask = current;
    } while (pedals.length);
  }
  if (trainer.active) {
    engine(trainer.stopped ? { finish: true } : g.riders[0]);
    draw(g, 0, false);
    ctx.clearRect(0, 0, 600, 448);
    requestAnimationFrame(loop);
    return;
  }
  for (let [n, i, k, target] of g.events)
    if (n > seq) {
      seq = n;
      if (i === id || i === -1) say(k === "burn" ? "fire" : k);
      else if (target === id) say(k === "hit" ? "bail" : k);
    }

  if (live) {
    const now = performance.now() / 1000;
    const line = announcer.step(
      g,
      id,
      next,
      now,
      speaking() || (voiceMuted() && now < captionUntil)
    );
    if (line) playLine(line);
  }
  engine(g.riders[id]);
  draw(
    socket
      ? presentation.frame(visualState(), id, receivedAt, performance.now())
      : g,
    id,
    false
  );
  hud();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
import {
  live,
  speaking,
  voiceMuted,
  stopVoice,
  cues,
  unlock,
  engine,
  impact,
  narrate,
  toggleVoice,
} from "./sound.js";
document.addEventListener("pointerdown", unlock);
document.addEventListener("keydown", unlock);
