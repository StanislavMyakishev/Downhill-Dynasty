const panel = document.createElement("pre");
panel.style.cssText =
  "position:fixed;top:8px;right:8px;z-index:9999;color:#bfffdc;background:#001718e8;padding:10px;font:13px monospace;pointer-events:none";
panel.hidden = true;
document.body.append(panel);
const modes = ["Auto", "Performance", "Balanced", "Quality"];
let choice = Math.max(0, modes.indexOf(localStorage.getItem("dynastyQuality"))),
  level = 3;
let start = performance.now(),
  prev = 0,
  bytes = 0,
  count = 0,
  hz = 0,
  good = 0;
const frames = [],
  samples = [];
export function packet(size) {
  bytes += size;
  count++;
}
export function serverRate(rate) {
  hz = rate ?? 0;
}
export function hotkey(e) {
  if (!["F3", "F4"].includes(e.code)) return false;
  e.preventDefault();
  if (e.repeat) return true;
  if (e.code === "F3" && e.shiftKey) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(samples)], { type: "application/json" })
    );
    a.download = "dynasty-performance.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } else if (e.code === "F3") panel.hidden = !panel.hidden;
  else {
    choice = (choice + 1) % 4;
    localStorage.setItem("dynastyQuality", modes[choice]);
    panel.hidden = false;
  }
  return true;
}
export function monitor(now, stats, active) {
  if (prev && now > prev) frames.push(now - prev);
  prev = now;
  const elapsed = (now - start) / 1000;
  if (elapsed >= 1) {
    frames.sort((a, b) => a - b);
    const p95 = Math.round(frames[Math.floor(frames.length * 0.95)] ?? 0);
    if (active && !document.hidden) {
      good = p95 < 19 ? good + 1 : 0;
      if (p95 > 28) level = Math.max(1, level - 1);
      if (good >= 6) {
        level = Math.min(3, level + 1);
        good = 0;
      }
    }
    const row = {
      fps: Math.round(frames.length / elapsed),
      p95,
      tick: hz,
      snapshots: Math.round(count / elapsed),
      down: Math.round(bytes / elapsed / 100) / 10,
      ack: Math.round(stats.ack),
      correction: +stats.error.toFixed(3),
      buffer: Math.round(stats.buffer),
      quality: modes[choice || level],
    };
    if (active) {
      samples.push(row);
      if (samples.length > 1800) samples.shift();
    }
    panel.textContent = `F3  NETWORK   F4  ${modes[choice]} / ${row.quality}
${row.fps} FPS   p95 ${p95} ms
Server ${hz} Hz   Updates ${row.snapshots}/s
Ack ${row.ack} ms   Down ${row.down} KB/s
Buffer ${row.buffer} ms   Correction ${row.correction} m
Shift+F3  Save report`;
    start = now;
    frames.length = 0;
    count = bytes = hz = 0;
  }
  return choice || level;
}
