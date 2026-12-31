// One running graph per tab. Duck only the backing track, after its volume control.
let context, wind, road, buffer, duck, track, talking, noticeTimer;
const $ = (id) => document.getElementById(id);
const buses = {},
  levels = {},
  errors = new Set();
const mix = $("mix"),
  state = $("audioState");
let previousVoice = 95,
  request = 0,
  speech,
  ready = false;
export const cues = await (await fetch("./cues.json")).json();

const hype = $("hype");
export let live = true;
try {
  live = localStorage.getItem("mix.live") !== "off";
} catch {}
function showMode() {
  hype.setAttribute("aria-pressed", String(live));
  hype.textContent = "LIVE COMMENTARY • " + (live ? "ON" : "OFF");
  $("sub").classList.toggle("live", live);
}
showMode();
hype.onclick = () => {
  live = !live;
  showMode();
  stopVoice();
  try {
    localStorage.setItem("mix.live", live ? "on" : "off");
  } catch {}
  narrate(live ? "intro" : "count");
};
let loadingLine = false;
export function speaking() {
  return !!talking || loadingLine;
}
export function voiceMuted() {
  return !levels.voice;
}
function notify(message) {
  $("notice").textContent = message;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => ($("notice").textContent = ""), 2200);
}
function report() {
  state.textContent = errors.size
    ? [...errors].join(" • ")
    : !context
      ? "PLAY TO ENABLE AUDIO"
      : context.state !== "running"
        ? "CLICK TO RESUME"
        : [
            !levels.music ? "MUSIC OFF" : track ? "MUSIC ON" : "LOADING MUSIC",
            !levels.voice
              ? "VOICE OFF"
              : talking
                ? "SPEAKING"
                : ready
                  ? "VOICE READY"
                  : "LOADING VOICE",
          ].join(" • ");
  mix.dataset.music =
    track && levels.music ? (talking ? "ducked" : "playing") : "off";
  mix.dataset.voice = talking ? "playing" : levels.voice ? "idle" : "muted";
  mix.querySelector("summary").textContent =
    "♫　AUDIO MIX" + (levels.voice ? "" : "　/ MUTE");
}
function failed(channel, error) {
  console.error(channel, error);
  errors.add(channel);
  notify(channel);
  report();
}
function update(id) {
  const input = $(id);
  levels[id] = +input.value;
  input.nextElementSibling.value = input.value + "%";
  if (id === "voice") {
    if (levels.voice) previousVoice = levels.voice;
    else stopVoice();
  }
  if (context)
    buses[id].gain.setTargetAtTime(
      levels[id] / 100,
      context.currentTime,
      0.015,
    );
  report();
}
for (const id of ["music", "voice", "fx"]) {
  const input = $(id);
  try {
    const saved = localStorage.getItem("mix." + id);
    if (saved !== null) input.value = saved;
  } catch {}
  input.oninput = () => {
    update(id);
    try {
      localStorage.setItem("mix." + id, input.value);
    } catch {}
  };
  update(id);
}
export function toggleVoice() {
  $("voice").value = levels.voice ? 0 : previousVoice;
  $("voice").oninput();
  notify(levels.voice ? "VOICE ON" : "VOICE OFF");
}
async function load(file) {
  const response = await fetch("./audio/" + file);
  if (!response.ok) throw Error(file + " " + response.status);
  return file.endsWith(".json")
    ? response.json()
    : context.decodeAudioData(await response.arrayBuffer());
}
export function unlock() {
  if (context) {
    if (context.state !== "running")
      context.resume().catch((e) => failed("AUDIO PAUSED", e));
    return;
  }
  try {
    context = new AudioContext();
    context.onstatechange = report;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -5;
    limiter.knee.value = 4;
    limiter.connect(context.destination);
    duck = context.createGain();
    duck.connect(limiter);
    for (const id of Object.keys(levels)) {
      const gain = (buses[id] = context.createGain());
      gain.gain.value = levels[id] / 100;
      gain.connect(id === "music" ? duck : limiter);
    }
    buffer = context.createBuffer(
      1,
      context.sampleRate * 2,
      context.sampleRate,
    );
    const a = buffer.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    wind = layer(450);
    road = layer(1600);
    load("ridge.mp3")
      .then((data) => {
        track = context.createBufferSource();
        track.buffer = data;
        track.loop = true;
        track.connect(buses.music);
        track.start();
        report();
      })
      .catch((e) => failed("MUSIC FAILED", e));
    speech = Promise.all([load("calls.mp3"), load("calls.json")])
      .then((result) => {
        ready = true;
        report();
        return result;
      })
      .catch((e) => {
        failed("VOICE FAILED", e);
        return null;
      });
    report();
  } catch (e) {
    failed("AUDIO UNAVAILABLE", e);
  }
}
export function stopVoice() {
  loadingLine = false;
  request++;
  if (!talking) return;
  talking.onended = null;
  if (talking.stop) talking.stop();
  else speechSynthesis.cancel();
  talking = null;
  duck.gain.setTargetAtTime(1, context.currentTime, 0.12);
  report();
}
function systemVoice(id) {
  if (!window.speechSynthesis) return failed("NO SYSTEM VOICE", id);
  const u = (talking = new SpeechSynthesisUtterance(cues[id][0]));
  u.lang = "zh-CN";
  const voices = speechSynthesis
    .getVoices()
    .filter((v) => /^zh[-_]CN/i.test(v.lang));
  const selected =
    voices.find((v) => /Eddy|Reed|Rocko|Li-mu|Yunxi/i.test(v.name)) ||
    voices[0];
  if (selected) u.voice = selected;
  u.rate = id === "go" ? 1 : id === "count" ? 1.24 : 1.38;
  u.pitch = /^(go|jump|win|hit|fire)$/.test(id) ? 1.25 : 1.06;
  u.volume = levels.voice / 100;
  u.onstart = () => {
    if (talking === u)
      duck.gain.setTargetAtTime(0.26, context.currentTime, 0.018);
  };
  u.onend = u.onerror = (e) => {
    if (talking !== u) return;
    talking = null;
    duck.gain.setTargetAtTime(1, context.currentTime, 0.12);
    if (e.error) failed("VOICE FAILED", e.error);
    report();
  };
  speechSynthesis.speak(u);
  report();
}
export async function narrate(id) {
  stopVoice();
  if (!levels.voice || !context) return;
  if (!speech) return systemVoice(id);
  const token = request,
    time = performance.now();
  loadingLine = true;
  const result = await speech;
  if (request !== token) return;
  loadingLine = false;
  if (performance.now() - time > 1500) return notify("VOICE LOADED LATE");
  if (!result) return systemVoice(id);
  const [data, offsets] = result;
  if (!offsets[id]) return failed("MISSING LINE", id);
  const [start, duration] = offsets[id];
  const src = (talking = context.createBufferSource());
  src.buffer = data;
  src.playbackRate.value = live ? 1.02 : id === "go" ? 1 : 1.07;
  src.connect(buses.voice);
  src.onended = () => {
    if (src !== talking) return;
    talking = null;
    duck.gain.setTargetAtTime(1, context.currentTime, 0.12);
    report();
  };
  duck.gain.setTargetAtTime(0.26, context.currentTime, 0.018);
  src.start(context.currentTime + 0.035, start, duration);
  report();
}
$("listen").onclick = () => {
  unlock();
  impact("land");
  narrate(live ? "intro" : "count");
};
function layer(frequency, seconds = 0) {
  let src = context.createBufferSource(),
    filter = context.createBiquadFilter(),
    gain = context.createGain();
  src.buffer = buffer;
  src.loop = !seconds;
  filter.frequency.value = frequency;
  gain.gain.value = 0;
  src.connect(filter).connect(gain).connect(buses.fx);
  src.start();
  if (seconds) {
    let t = context.currentTime;
    gain.gain.setValueAtTime(0.42, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    src.stop(t + seconds);
  }
  return gain.gain;
}
export function engine(r) {
  if (!context) return;
  const v = r.finish ? 0 : r.v / 25;
  wind.setTargetAtTime(v * v * 0.12, context.currentTime, 0.12);
  road.setTargetAtTime(r.h ? 0 : v * 0.028, context.currentTime, 0.045);
}
export function impact(k) {
  if (!context) return;
  if (k === "hit" || k === "bail") layer(2100, 0.34);
  if (k === "land" || k === "jump") layer(480, 0.23);
  if (k === "boost") layer(820, 0.8);
}
