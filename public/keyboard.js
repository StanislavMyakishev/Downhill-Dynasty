// Fixed wire values keep older clients and gamepads compatible.
export const LEFT_HIT = 262144,
  RIGHT_HIT = 524288,
  TURN = 1048576;
export const presets = {
  modern: {
    left: "KeyA",
    right: "KeyD",
    pedal: "KeyW",
    brake: "KeyS",
    jump: "Space",
    sprint: "ShiftLeft",
    attack: "KeyF",
    rescue: "KeyQ",
    reset: "KeyR",
    forward: "KeyI",
    back: "KeyK",
    one: "KeyJ",
    cliff: "KeyL",
    can: "KeyU",
    hop: "KeyO",
    advanced: "KeyC",
  },
};
const { sprint, ...shared } = presets.modern;
presets.legacy = { ...shared, advanced: "ShiftLeft", flip: "KeyE" };
export const names = {
  left: "Steer left",
  right: "Steer right",
  pedal: "Pedal",
  brake: "Brake",
  jump: "Charge / release jump",
  sprint: "Sprint with pedal",
  attack: "Attack",
  rescue: "Team rescue",
  reset: "Reset",
  forward: "Lean forward",
  back: "Lean back",
  one: "One Legger",
  cliff: "Cliff Hanger",
  can: "Double Can Can",
  hop: "Bar Hop",
  advanced: "Advanced tricks",
  flip: "Rotate",
};
const bits = {
  left: 1,
  right: 2,
  pedal: 4,
  brake: 8,
  jump: 16,
  attack: 32,
  flip: 64,
  reset: 128,
  rescue: 256,
  forward: 512,
  back: 1024,
  one: 2048,
  cliff: 4096,
  can: 8192,
  hop: 16384,
  advanced: 32768,
  sprint: 65536,
};
const arrows = {
  ArrowUp: "pedal",
  ArrowDown: "brake",
  ArrowLeft: "left",
  ArrowRight: "right",
};
export const display = (code) =>
  code
    .replace(/^Key|^Digit/, "")
    .replace("ShiftLeft", "Shift")
    .replace("ShiftRight", "R Shift");
export function valid(code) {
  return (
    /^(Key[A-Z]|Digit[0-9]|Space|ShiftLeft|ShiftRight)$/.test(code) &&
    !["KeyM", "KeyP"].includes(code)
  );
}
export function keyboard() {
  let preset = "modern",
    map = { ...presets.modern },
    resetAt = Infinity,
    rotation = 0;
  const down = new Map();
  function clear() {
    down.clear();
    rotation = 0;
    resetAt = Infinity;
  }
  function configure(name, custom = {}) {
    if (!Object.hasOwn(presets, name)) return false;
    const bindings = { ...presets[name] };
    for (const a in bindings)
      if (Object.hasOwn(custom, a)) bindings[a] = custom[a];
    const codes = Object.values(bindings);
    if (!codes.every(valid) || new Set(codes).size !== codes.length)
      return false;
    clear();
    preset = name;
    map = bindings;
    return true;
  }
  function press(code, air, now) {
    if (down.has(code)) return true;
    const a =
      arrows[code] ||
      (preset === "modern" && code === "ControlLeft"
        ? "advanced"
        : Object.keys(map).find((a) => map[a] === code));
    if (!a) return false;
    let value = bits[a];
    if (preset === "modern") {
      if (a === "reset") {
        resetAt = now + 500;
        value = 0;
      }
      // Latch the context until release. Landing must never convert a pose to a punch.
      if (!air && a === "one") value = LEFT_HIT;
      if (!air && a === "cliff") value = RIGHT_HIT;
      if (a === "jump" && air) value = TURN;
    }
    down.set(code, value);
    if (
      preset === "modern" &&
      air &&
      !rotation &&
      [TURN, 512, 1024, 2048, 4096].includes(value)
    ) {
      const active = [...down.values()];
      if (active.includes(TURN)) {
        const dir = [2048, 4096, 512, 1024].find((bit) => active.includes(bit));
        if (dir) {
          rotation = TURN * { 512: 1, 1024: 2, 2048: 3, 4096: 4 }[dir];
          for (const [k, v] of down) if (v === dir) down.set(k, 0);
        }
      }
    }
    return true;
  }
  function release(code) {
    if (code === map.reset) resetAt = Infinity;
    if (code === map.jump) rotation = 0;
    return down.delete(code);
  }
  function read(now) {
    let k = 0;
    for (const v of down.values()) if (v !== TURN) k |= v;
    if (!(k & 4)) k &= ~65536;
    if (now >= resetAt) k |= 128;
    if (rotation) k |= 64 | rotation;
    return k;
  }
  return {
    get held() {
      return [...down.keys()].map(display);
    },
    get preset() {
      return preset;
    },
    get map() {
      return map;
    },
    configure,
    clear,
    press,
    release,
    read,
  };
}
