import { fork } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

export async function serve(fn) {
  const child = fork("server.js", [], {
    execArgv: [],
    env: { ...process.env, PORT: "0", DYNASTY_TEST_SERVER: "1" },
  });
  const stop = () => child.kill();
  process.once("exit", stop);
  try {
    const [{ port }] = await once(child, "message", {
      signal: AbortSignal.timeout(15000),
    });
    const url = "http://127.0.0.1:" + port;
    for (const file of [
      "index.html",
      "game.js",
      "sim.js",
      "view.js",
      "instruments.js",
    ]) {
      const resp = await fetch(url + "/" + file);
      assert(
        resp.ok &&
          Buffer.from(await resp.arrayBuffer()).equals(
            readFileSync("public/" + file),
          ),
        "served bytes differ: " + file,
      );
    }
    return await fn(url);
  } finally {
    stop();
    process.off("exit", stop);
  }
}
