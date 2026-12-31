import { pack } from "./public/stream.js";
import { gzipSync } from "node:zlib";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { WebSocketServer } from "ws";
import { race, tick, summitEvent } from "./public/sim.js";
const hosted = !!(process.env.RENDER || process.env.DYNASTY_ORIGIN);
const origin = process.env.DYNASTY_ORIGIN || process.env.RENDER_EXTERNAL_URL;
const secret = process.env.DYNASTY_HOST_KEY;
if (
  hosted &&
  (!origin?.startsWith("https://") ||
    new URL(origin).origin !== origin ||
    !/^[a-zA-Z0-9_+\/=-]{24,128}$/.test(secret || ""))
)
  throw Error("Set canonical HTTPS origin and private DYNASTY_HOST_KEY");
const capacity = Number(process.env.DYNASTY_ROOMS ?? 8);
if (!Number.isSafeInteger(capacity) || capacity < 1 || capacity > 64)
  throw Error("Invalid DYNASTY_ROOMS");
const ttl = 600000;
let healthy = false;
const root = path.resolve("public");
const server = http.createServer((req, res) => {
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cache-Control", "no-cache");
  let url;
  try {
    url = new URL(req.url, "http://localhost").pathname;
  } catch {
    return res.writeHead(400).end();
  }
  if (url === "/live") return res.end("live");
  if (url === "/ready")
    return res
      .writeHead(healthy ? 200 : 503)
      .end(healthy ? "ready" : "starting");
  const f = path.resolve(root, "." + (url === "/" ? "/index.html" : url));
  if (
    !f.startsWith(root + "/") ||
    !fs.statSync(f, { throwIfNoEntry: false })?.isFile()
  ) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    "content-type",
    {
      ".html": "text/html",
      ".js": "text/javascript",
      ".wasm": "application/wasm",
      ".json": "application/json",
      ".css": "text/css",
      ".mp3": "audio/mpeg",
    }[path.extname(f)] || "application/octet-stream"
  );
  fs.createReadStream(f).pipe(res);
});
const rooms = new Map();
// Keep the finish prompt and the authoritative start decision in sync.
function canStart(r) {
  return (
    r.clients.filter(Boolean).length >= 2 &&
    (!r.g ||
      r.clients.every((c, i) => {
        const rider = r.g.riders[i];
        return !c || (rider.settled && rider.outro - rider.settled > 2);
      }))
  );
}
function send(r) {
  const ready = canStart(r),
    host = r.clients.findIndex(Boolean),
    n = r.clients.filter(Boolean).length;
  const serial = (r.serial = (r.serial ?? 0) + 1);
  let delta;
  for (const [i, c] of r.clients.entries()) {
    if (c?.readyState !== 1) continue;
    if (c.bufferedAmount > 16000) {
      c.refresh = true;
      continue;
    }
    if (c.bufferedAmount > 4000 && c.compact && serial % 2 && r.g && !ready) {
      c.refresh = true;
      continue;
    }
    const compact = c.compact && r.g;
    const full = !compact || !r.base || c.refresh || serial % 40 === 0;
    const packet = {
      id: full ? r.id : undefined,
      generation: r.generation,
      ack: c.applied ?? 0,
      i,
      n,
      host,
      ready,
      mode: r.mode,
      end: r.end,
      seat: full ? c.token : undefined,
      serial,
      hz: tickRate,
    };
    if (full) packet.g = r.g;
    else packet.delta = delta ??= pack(r.g, r.base);
    c.refresh = false;
    const message = JSON.stringify(packet);
    c.send(c.gzip && r.g ? gzipSync(message, { level: 1 }) : message);
  }
  if (r.g && r.clients.some((c) => c?.compact)) r.base = structuredClone(r.g);
}
let tickRate = 60,
  ticks = 0,
  measured = performance.now();
const ws = new WebSocketServer({
  noServer: true,
  maxPayload: 512,
  perMessageDeflate: false,
});
server.on("upgrade", (req, socket, head) => {
  const expected = hosted ? origin : "http://" + req.headers.host;
  const local = ["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(
    req.socket.remoteAddress
  );
  if (
    !healthy ||
    req.url !== "/" ||
    (!hosted && !local) ||
    (req.headers.origin !== expected && (hosted || req.headers.origin)) ||
    ws.clients.size >= capacity * 4 + 8
  )
    return socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
  ws.handleUpgrade(req, socket, head, (c) => ws.emit("connection", c));
});
setInterval(() => {
  for (const c of ws.clients) {
    if (!c.alive || c.bufferedAmount > 128000) {
      c.terminate();
      continue;
    }
    c.alive = false;
    c.ping();
  }
  for (const r of rooms.values())
    if (!r.g && Date.now() >= r.expires)
      for (const c of r.clients)
        c?.close(4002, "Invitation expired. Create a new room.");
}, 10000).unref();
ws.on("connection", (c) => {
  c.alive = true;
  c.on("pong", () => (c.alive = true));
  // Report denials as data even if an intermediary loses the close frame.
  function deny(code, reason) {
    if (c.readyState !== 1) return;
    c.send(JSON.stringify({ denied: code, reason }));
    c.close(code, reason);
  }
  const timer = setTimeout(() => deny(4001, "Join timed out"), 10000);
  c.on("close", () => clearTimeout(timer));
  let credits = 160,
    lastMessage = performance.now();
  c.seq = 0;
  let r;
  c.on("message", (buf, binary) => {
    if (c.readyState !== 1) return;
    const now = performance.now();
    credits = Math.min(160, credits + (now - lastMessage) * 0.12) - 1;
    lastMessage = now;
    if (credits < 0) return deny(4008, "Input rate exceeded");
    const reject = () => c.close(4001, "Invalid room message");
    let m;
    try {
      m = JSON.parse(buf);
    } catch {
      return reject();
    }
    if (binary || !m || typeof m !== "object" || Array.isArray(m))
      return reject();
    const only = (...fields) => Object.keys(m).every((k) => fields.includes(k));
    if (!r) {
      if ((hosted || m.protocol !== undefined) && m.protocol !== 51)
        return deny(4004, "Version mismatch. Reload the game.");
      if (
        !only(
          "join",
          "mode",
          "end",
          "protocol",
          "access",
          "gzip",
          "compact",
          "resume"
        )
      )
        return reject();
      c.gzip = m.gzip === true;
      c.compact = m.compact === 1;
      c.refresh = true;
      if (c.compact) c.token = randomBytes(24).toString("hex");
      if (m.resume !== undefined) {
        const room = rooms.get(m.join);
        const seat = room?.seats?.get(m.resume);
        if (
          !seat ||
          !room.g ||
          seat.until <= Date.now() ||
          room.clients[seat.i]
        )
          return deny(4000, "Seat expired");
        room.seats.delete(m.resume);
        clearTimeout(timer);
        r = room;
        r.clients[seat.i] = c;
        c.inputs = [];
        c.pedals = [];
        c.key = 0;
        send(r);
        return;
      }
      if (
        m.join !== undefined &&
        !/^[a-f0-9]{32}$/.test(typeof m.join === "string" ? m.join : "")
      )
        return reject();
      let id = m.join || randomBytes(16).toString("hex");
      if (!m.join) {
        if (
          !["race", "coop"].includes(m.mode) ||
          !summitEvent(m.end)
        )
          return reject();
        if (hosted && m.access !== secret)
          return deny(4003, "Private alpha host key required");
        if (rooms.size >= capacity)
          return deny(4005, "Alpha full. Try again later.");
        rooms.set(id, {
          id,
          clients: [],
          mode: m.mode,
          end: summitEvent(m.end).end,
          expires: Date.now() + ttl,
          generation: 0,
        });
      }
      clearTimeout(timer);
      let a = rooms.get(id);
      if (!a || Date.now() >= a.expires || a.g || a.clients.length >= 4)
        return deny(4000, "Room full, missing or racing");
      r = a;
      r.clients.push(c);
      send(r);
      return;
    }
    if (
      m.start !== true &&
      (!only("key", "seq", "generation") ||
        !Number.isInteger(m.key) ||
        m.key < 0 ||
        m.key >= 2097152)
    )
      return reject();
    if (m.start === true && !only("start", "generation")) return reject();
    if ((hosted || m.generation !== undefined) && m.generation !== r.generation)
      return;
    if (r.g && typeof m.key === "number") {
      if (hosted || m.seq !== undefined) {
        if (!Number.isSafeInteger(m.seq) || m.seq <= c.seq) return;
        c.seq = m.seq;
        // WS preserves ordering but may deliver several edges between steps.
        // On blur neutralize immediately, including any queued actions.
        if (m.key & 131072) c.inputs.length = 0;
        if (c.inputs.length >= 32) return deny(4008, "Input backlog exceeded");
        c.inputs.push({ key: m.key, seq: m.seq });
        return;
      }
      const k = m.key | 0;
      const edges = (c.pedals ??= []);
      if (k & 131072) {
        edges.length = 0;
        edges.push(131072);
      } else if ((c.key ^ k) & 4 && edges.length < 32) edges.push(k & 4);
      c.key = k & ~131072;
    }
    if (c === r.clients.find(Boolean) && m.start && canStart(r)) {
      r.clients = r.clients.filter(Boolean);
      for (const client of r.clients) {
        client.inputs = [];
        client.key = 0;
        client.pedals = [];
      }
      r.seats = new Map();
      r.base = null;
      r.generation++;
      r.g = race(r.mode, r.clients.length, r.end);
      send(r);
    }
  });
  c.on("error", () => {});
  c.on("close", () => {
    if (!r) return;
    const index = r.clients.indexOf(c);
    if (index < 0) return;
    r.clients[index] = null;
    if (r.g && c.token) {
      const seats = r.seats;
      seats.set(c.token, { i: index, until: Date.now() + 15000 });
      setTimeout(() => {
        seats.delete(c.token);
        if (r.seats === seats && !seats.size && !r.clients.some(Boolean))
          rooms.delete(r.id);
      }, 15000).unref();
    }
    if (!r.g) r.clients = r.clients.filter(Boolean);
    if (!r.clients.some(Boolean) && !r.seats?.size) rooms.delete(r.id);
    else send(r);
  });
});
let last = performance.now(),
  frame = 0;
setInterval(() => {
  let now = performance.now();
  healthy = true;
  while (last + 1000 / 60 <= now) {
    last += 1000 / 60;
    frame++;
    ticks++;
    if (now - measured >= 1000) {
      tickRate = Math.round((ticks * 1000) / (now - measured));
      ticks = 0;
      measured = now;
    }
    for (let r of rooms.values())
      if (r.g) {
        tick(
          r.g,
          r.clients.map((c) => {
            if (!c || c.readyState !== 1) return 0;
            const edge = c.inputs.shift();
            if (edge) {
              c.applied = edge.seq;
              c.key = edge.key & ~131072;
              return edge.key;
            }
            return c.pedals.length ? (c.key & ~4) | c.pedals.shift() : c.key;
          })
        );
        if (last + 1000 / 60 > now && frame - (r.sent ?? 0) >= 3) {
          send(r);
          r.sent = frame;
        }
      }
  }
}, 8);
// Validation uses an ephemeral loopback port and an IPC handshake.
server.listen(
  Number(process.env.PORT ?? 4187),
  hosted && !process.env.DYNASTY_TEST_SERVER ? "0.0.0.0" : "127.0.0.1",
  () => {
    if (process.env.DYNASTY_TEST_SERVER)
      process.send?.({ port: server.address().port });
  }
);
