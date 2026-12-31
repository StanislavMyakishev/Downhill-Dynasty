import { elapsed, signatureReady } from "./sim.js";
// Original low-resolution race instrumentation. All coordinates in the 600x448 HUD.
const pieces = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
function number(c, text, x, y, h, color) {
  c.save();
  c.translate(x, y);
  c.scale(h / 24, h / 24);
  c.transform(1, 0, -0.045, 1, 0, 0);
  c.fillStyle = color;
  for (const d of String(text)) {
    if (d === ":") {
      for (const k of [6, 15]) c.fillRect(1, k, 3, 3);
      c.translate(6, 0);
      continue;
    }
    const mask = pieces[Number(d)];
    for (let i = 0; i < 7; i++)
      if (mask & (1 << i)) {
        c.save();
        c.translate([1, 14, 14, 1, 2, 2, 1][i], [2, 1, 12, 22, 12, 1, 12][i]);
        if (i !== 0 && i !== 3 && i !== 6) c.rotate(Math.PI / 2);
        let w = i % 3 === 0 ? 13 : 11;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(2, -1.85);
        c.lineTo(w - 2, -1.85);
        c.lineTo(w, 0);
        c.lineTo(w - 2, 1.85);
        c.lineTo(2, 1.85);
        c.fill();
        c.restore();
      }
    c.translate(18, 0);
  }
  c.restore();
}
const pad = (n, l = 2) => String(Math.floor(n)).padStart(l, "0");
function panel(c, x, y, width, height, r, color, line) {
  c.beginPath();
  c.roundRect(x, y, width, height, r);
  c.fillStyle = color;
  c.fill();
  if (line) {
    c.lineWidth = 2;
    c.strokeStyle = line;
    c.stroke();
  }
}
export function instruments(c, g, r, sorted) {
  c.save();
  const rank = sorted.indexOf(r) + 1,
    t = elapsed(g, r),
    ink = "#1c271c";
  c.lineJoin = "round";
  c.save();
  c.translate(525, 390);
  c.scale(0.99, 1);
  c.translate(-525, -390);
  const shell = c.createLinearGradient(0, 343, 0, 436);
  shell.addColorStop(0, "#767897");
  shell.addColorStop(0.24, "#35375e");
  shell.addColorStop(0.81, "#252441");
  shell.addColorStop(1, "#0b0e1e");
  c.beginPath();
  c.moveTo(470, 421);
  c.quadraticCurveTo(470, 351, 489, 348);
  c.quadraticCurveTo(526, 340, 563, 348);
  c.quadraticCurveTo(583, 351, 585, 422);
  c.quadraticCurveTo(584, 437, 567, 435);
  c.lineTo(483, 432);
  c.quadraticCurveTo(469, 432, 470, 421);
  c.fillStyle = shell;
  c.fill();
  c.strokeStyle = "#141428";
  c.lineWidth = 2;
  c.stroke();
  panel(c, 490, 354, 74, 70, [11, 11, 4, 4], "#c1ccb5", "#0d1414");
  for (let j = 0; j < 9; j++)
    for (let side of [-1, 1]) {
      const on =
        side < 0 ? j < Math.ceil((r.stamina / 100) * 9) : j < r.v * 0.35;
      const color =
        side < 0
          ? "#64ee22"
          : j < 4
            ? "#ffe42a"
            : j < 7
              ? "#ff8616"
              : "#eb3010";
      panel(
        c,
        522 + side * (48 - j * j * 0.091),
        417 - j * 7.1,
        10,
        5,
        1,
        on ? color : "#24243a",
        "#121320",
      );
    }
  number(c, pad(r.v * 2.237), 497, 362, 18, ink);
  c.font = "900 11px monospace";
  c.textAlign = "left";
  c.fillStyle = ink;
  c.fillText("MPH", 529, 377);
  c.fillRect(497, 383, 59, 1);
  c.fillRect(497, 404, 59, 1);
  number(c, pad(t / 60) + ":" + pad(t % 60), 504, 387, 14, ink);
  number(c, pad(r.score, 6).slice(-6), 501, 408, 12, ink);
  c.save();
  panel(c, 467, 258, 134, 49, 6, "#091529ed");
  c.textAlign = "left";
  c.font = "bold 12px Arial";
  for (const [y, title, value, tint] of [
    [272, r.sprint ? "SPRINT" : "STAMINA", r.stamina / 100, "#94f690"],
    [
      294,
      signatureReady(r) ? "SIGNATURE READY" : "SIGNATURE LOCKED",
      r.trickCharge / 1500,
      signatureReady(r) ? "#ffe249" : "#bbe0ff",
    ],
  ]) {
    c.fillStyle = tint;
    c.fillText(title, 474, y);
    c.fillStyle = "#3b495e";
    c.fillRect(474, y + 4, 117, 4);
    c.fillStyle = tint;
    c.fillRect(474, y + 4, 117 * Math.min(1, value), 4);
  }
  c.restore();
  panel(c, 513, 311, 105, 22, [20, 0, 0, 2], "#091529ca");
  c.fillStyle = "#ced4ff";
  c.font = "bold 14px monospace";
  c.fillText(
    ["", "PUNCH", "KICK", "HIP", "STICK", "×" + r.ammo][
      r.tier === 5 && !r.ammo ? 4 : r.tier || 1
    ],
    530,
    327,
  );
  c.restore();
  const route = (f) => [14 + f * 46 + Math.floor(f * 3) * 4, 235 + f * 198];
  c.fillStyle = "#19241d60";
  c.beginPath();
  c.moveTo(0, 235);
  c.lineTo(14, 235);
  c.lineTo(71, 433);
  c.lineTo(0, 433);
  c.fill();
  for (const [color, w] of [
    ["#15201a", 8],
    ["#abb992", 6],
    ["#19382c", 3],
  ]) {
    c.beginPath();
    c.moveTo(...route(0));
    for (let i = 1; i <= 80; i++) c.lineTo(...route(i / 80));
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  for (let a of [...sorted].reverse()) {
    let [x, y] = route(a.s / g.end);
    c.fillStyle = a === r ? "#ff4221" : "#caf291";
    c.fillRect(x - 2.5, y - 2, 5, 4);
  }
  c.shadowBlur = 2;
  c.shadowColor = "black";
  c.shadowOffsetX = 1;
  c.shadowOffsetY = 1;
  number(c, rank, rank === 10 ? 5 : 18, 375, 26, "#eeeeda");
  c.fillStyle = "#d5dfbd";
  c.fillRect(12, 405, 28, 2);
  number(c, 10, 14, 412, 18, "#d7e1ca");
  if (g.t < 0.55) {
    c.shadowColor = "#d6c195";
    c.shadowBlur = 1;
    if (g.t < 0) number(c, Math.ceil(-g.t), 276, 127, 76, "#090b0f");
    else {
      c.fillStyle = "#ffda47";
      c.font = "italic 1000 59px Arial";
      c.textAlign = "center";
      c.fillText("GO!", 300, 184);
    }
  } else if (
    r.score > 0 &&
    !r.finish &&
    g.events.some(
      ([, i, k, , t]) =>
        i === r.i && g.t - t < 2.1 && (k === "hit" || k === "land"),
    )
  ) {
    c.fillStyle = "#c3f198";
    c.font = "bold 16px monospace";
    c.textAlign = "right";
    c.fillText("总计  " + r.score, 561, 84);
    c.fillText("水瓶  " + r.ammo, 561, 64);
  }
  c.restore();
}
