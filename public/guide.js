import { display, names, presets } from "./keyboard.js";
const $ = (id) => document.getElementById(id);
export function setupGuide(input) {
  // Carry existing players' controls and coaching progress into the new namespace.
  try {
    for (const suffix of ["layout", "keys.modern", "keys.legacy", "tips"]) {
      const prior = localStorage.getItem("lod." + suffix);
      const key = "dynasty." + suffix;
      if (prior !== null && localStorage.getItem(key) === null)
        localStorage.setItem(key, prior);
    }
  } catch {
    // Storage can be disabled in private sessions.
  }
  const guide = $("guide"),
    layout = $("layout"),
    message = $("message");
  let tab = "ride",
    listening = "";
  function load(name) {
    let custom;
    try {
      custom = JSON.parse(localStorage.getItem("dynasty.keys." + name));
    } catch {}
    if (!input.configure(name, custom || {})) input.configure("modern");
    layout.value = input.preset;
  }
  function save() {
    try {
      localStorage.setItem("dynasty.layout", input.preset);
      localStorage.setItem(
        "dynasty.keys." + input.preset,
        JSON.stringify(input.map),
      );
    } catch {
      message.textContent = "Changes apply for this session only.";
    }
  }
  let name;
  try {
    name = localStorage.getItem("dynasty.layout");
  } catch {}
  load(name || "modern");
  function render() {
    const modern = input.preset === "modern",
      key = (a) => display(input.map[a]);
    const cap = (a) => "<kbd>" + key(a) + "</kbd>";
    $("basics").innerHTML =
      "<span>" +
      cap("pedal") +
      " Pedal</span><span>" +
      cap("left") +
      cap("right") +
      " Steer</span><span>" +
      cap("brake") +
      " Brake</span><span>" +
      cap("jump") +
      ' Jump · hold & release</span><button id="showKeys"><kbd>F1</kbd> Controls</button>';
    $("showKeys").onclick = open;
    document
      .querySelectorAll("[data-tab]")
      .forEach((b) =>
        b.setAttribute("aria-pressed", String(tab === b.dataset.tab)),
      );
    $("defaults").hidden = tab === "other";
    const air = tab === "air";
    $("hint").textContent =
      tab === "ride"
        ? "Hold " +
          key("jump") +
          " to charge. Release to jump. Double-tap and hold " +
          key("pedal") +
          " to sprint. " +
          (modern
            ? "On the ground, " +
              key("one") +
              " attacks left and " +
              key("cliff") +
              " attacks right. "
            : "") +
          "Arrow keys also steer, pedal and brake."
        : air
          ? "Hold each pose for 0.1 s. Each scores once per jump. Release before landing. Hold " +
            key("advanced") +
            (modern ? " (or left Ctrl)" : "") +
            " for advanced tricks. Signature needs a full meter. " +
            (modern
              ? "For a rotation, press jump again and add a direction."
              : "Use the rotation key with steering or back lean.")
          : "Keyboard shortcuts stay the same in both presets. Online races continue while your menu is open.";
    const root = $("bindings");
    root.replaceChildren();
    function row(title, label, action) {
      const el = document.createElement("div"),
        chip = document.createElement(action ? "button" : "kbd");
      el.textContent = title;
      chip.textContent = action && action === listening ? "Press key" : label;
      if (action) {
        chip.dataset.action = action;
        chip.setAttribute("aria-label", title + " " + label);
        chip.onclick = () => {
          listening = action;
          render();
          message.textContent =
            "Press a letter, number, Shift or Space. Esc cancels.";
        };
      }
      el.append(chip);
      root.append(el);
    }
    if (tab === "other") {
      for (const pair of [
        ["Race menu", "Esc"],
        ["Controls", "F1"],
        ["Standings · hold", "Tab"],
        ["Voice", "M"],
        ["Pixel filter", "P"],
        ["Rematch when ready", "Enter"],
      ])
        row(...pair);
    } else if (!air) {
      for (const a of [
        "pedal",
        "brake",
        "left",
        "right",
        "jump",
        "sprint",
        "forward",
        "back",
        "attack",
        "rescue",
        "reset",
      ])
        if (input.map[a])
          row(
            a === "reset" && modern ? "Reset · hold 0.5 s" : names[a],
            key(a),
            a,
          );
      if (modern) {
        row("Attack left", key("one"), "one");
        row("Attack right", key("cliff"), "cliff");
      }
    } else {
      const pose = ["one", "cliff", "can", "hop"];
      for (const [i, a] of pose.entries()) {
        row(names[a], key(a), a);
        row(
          ["Superman", "No Hander", "Tabletop", "Signature"][i],
          key("advanced") + " + " + key(a),
        );
      }
      row("Advanced modifier", key("advanced"), "advanced");
      if (!modern) row("Rotate", key("flip"), "flip");
      const rotate = key(modern ? "jump" : "flip");
      for (const [i, a] of (modern
        ? ["forward", "back", "one", "cliff"]
        : ["", "back", "left", "right"]
      ).entries())
        row(
          ["Front flip", "Backflip", "360 left", "360 right"][i],
          (a ? key(a) + " + " : "") + rotate,
        );
    }
    message.textContent =
      tab === "other"
        ? ""
        : "Select a key to change it. Shared keys update in both tabs.";
  }
  function open() {
    tab = "ride";
    listening = "";
    render();
    guide.showModal();
    $("closeGuide").focus();
  }
  function close() {
    listening = "";
    guide.close();
    if (!$("menu").hidden) return;
    $("showKeys").focus();
  }
  function handle(e) {
    if (!guide.open) return false;
    if (listening) {
      e.preventDefault();
      if (e.code === "Escape") {
        listening = "";
        render();
        return true;
      }
      if (
        !input.configure(input.preset, { ...input.map, [listening]: e.code })
      ) {
        message.textContent =
          "Unavailable or already assigned. Try another key or Esc.";
        return true;
      }
      const a = listening;
      listening = "";
      render();
      save();
      document.querySelector('[data-action="' + a + '"]').focus();
    } else if (["Escape", "F1"].includes(e.code)) {
      e.preventDefault();
      close();
    }
    return true;
  }
  for (const b of document.querySelectorAll("[data-tab]"))
    b.onclick = () => {
      tab = b.dataset.tab;
      listening = "";
      render();
    };
  layout.onchange = () => {
    load(layout.value);
    listening = "";
    render();
    save();
  };
  $("defaults").onclick = () => {
    input.configure(input.preset);
    listening = "";
    render();
    save();
  };
  $("closeGuide").onclick = close;
  $("openGuide").onclick = open;
  render();
  return { handle, open };
}
