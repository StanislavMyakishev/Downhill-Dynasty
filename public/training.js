import { attempt, base, chord, titles } from "./lessons.js";
const $ = (id) => document.getElementById(id);
export function training(input, begin, clear) {
  let target = 1,
    run,
    frame = 0,
    record = null,
    keys = [],
    buttons = [];
  const book = $("catalogue"),
    preview = $("motionPreview");
  function choose(n) {
    target = n;
    for (const [i, b] of [...$("moves").children].entries())
      b.setAttribute("aria-pressed", String(i === n - 1));
    const rotate = n > 8;
    $("moveInfo").textContent =
      chord(input, n) + "　 /　" + base[n] + " base pts";
    $("moveHint").textContent =
      n === 8
        ? "Fill the meter first. Release before landing."
        : rotate
          ? "Start early. Finish a full turn before landing."
          : "Hold the pose in the air. Let go before landing.";
    $("launch").textContent = "PRACTICE　 /　" + titles[n];
    preview.setAttribute("aria-label", titles[n] + " demonstration");
    preview.style.backgroundImage = 'url("./tricks/' + n + '.jpg")';
    const cols = rotate ? 9 : 5,
      rows = rotate ? 5 : 3;
    preview.style.backgroundSize = cols * 100 + "% " + rows * 100 + "%";
    cancelAnimationFrame(frame);
    const start = performance.now();
    function show(now) {
      const t = Math.max(0, Math.floor((now - start) / 65)) % 50;
      const j = rotate
        ? Math.min(t, 44)
        : Math.max(0, Math.min(12, t - 3, 42 - t));
      preview.style.backgroundPosition =
        ((j % cols) * 100) / (cols - 1) +
        "% " +
        (Math.floor(j / cols) * 100) / (rows - 1) +
        "%";
      frame = requestAnimationFrame(show);
    }
    show(start);
  }
  for (let n = 1; n < titles.length; n++) {
    const b = document.createElement("button");
    b.textContent = titles[n];
    b.onclick = () => choose(n);
    $("moves").append(b);
  }
  function catalogue() {
    clear();
    choose(target);
    book.showModal();
    $("launch").focus();
  }
  function close(cancel = true) {
    book.close();
    cancelAnimationFrame(frame);
    if (cancel && run) {
      target = run.target;
      $("fullMeter").checked = run.full;
      update();
    }
  }
  function start(replay = false) {
    if (replay && !record) return;
    close(false);
    if (!replay) {
      record = null;
      buttons = [];
    }
    keys = [];
    run = attempt(target, $("fullMeter").checked, replay ? record : null);
    $("practice").hidden = false;
    document.activeElement?.blur();
    $("practiceTitle").textContent =
      (replay ? "REPLAY  /  " : "") + titles[target];
    $("replay").disabled = true;
    begin(run.g);
    update();
  }
  function update() {
    const { r, result, combo } = run;
    $("speed").textContent = $("slower").checked
      ? "0.4×  /  Slow"
      : "1×  /  Normal";
    const cue = $("practiceCue"),
      label = chord(input, target);
    if (cue.dataset.label !== label) {
      cue.dataset.label = label;
      cue.replaceChildren();
      for (const part of label.split(" + ")) {
        if (cue.childElementCount) cue.append("+");
        const cap = document.createElement("kbd");
        cap.textContent = part;
        cue.append(cap);
      }
    }
    for (const cap of cue.children)
      cap.classList.toggle("active", keys.includes(cap.textContent));
    $("feedback").textContent =
      result ||
      (!r.h
        ? "Auto jump ahead"
        : r.vy < 0 && r.pose
          ? "Release now"
          : r.pending
            ? combo + "  +" + r.pending
            : target === 8 && !run.full
              ? "Meter empty · choose full meter"
              : "Go!  " + chord(input, target));
    $("liveKeys").textContent =
      (run.replay ? "Replay" : "Input") +
      "  ·  " +
      (keys.join(" + ") || "—") +
      (r.h ? "   /   " + r.air.toFixed(2) + " s" : "");
  }
  function step(k) {
    if (!run || run.result) return;
    const codes = input.held;
    run.step(k);
    if (!run.replay) buttons.push(codes);
    keys = buttons[run.tape.length - 1] || [];
    if (run.result) {
      if (!run.replay) record = run.tape;
      $("replay").disabled = false;
    }
    update();
  }
  $("training").onclick = catalogue;
  $("catalogueBtn").onclick = catalogue;
  $("catalogueBack").onclick = close;
  $("launch").onclick = () => start();
  $("retry").onclick = () => start();
  $("replay").onclick = () => start(true);
  $("speed").onclick = () => {
    $("slower").checked = !$("slower").checked;
    update();
    $("speed").blur();
  };
  return {
    get active() {
      return !!run;
    },
    get stopped() {
      return book.open || !!run?.result;
    },
    get speed() {
      return $("slower").checked ? 0.4 : 1;
    },
    step,
    update,
    start,
    close,
  };
}
