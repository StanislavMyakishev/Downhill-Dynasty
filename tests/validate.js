import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { once } from "node:events";
import { snapshot, verify, ready, digest, clips } from "./evidence.js";
import { serve } from "./server.js";
import { faults } from "./faults.js";
import assert from "node:assert/strict";

const args = process.argv.slice(2);
if (args[0] === "--check") {
  const candidate = ready(resolve(args[1]));
  console.log("Reviewed candidate", candidate.id, candidate.build);
} else {
  assert(
    args.length === 0 || (args.length === 1 && args[0] === "--release"),
    "Use --release or --check RUN_DIRECTORY",
  );
  await validate(args.includes("--release"));
}

async function validate(release) {
  const id = new Date().toISOString().replaceAll(":", "-");
  const dir = resolve("../Review/validation", id);
  mkdirSync(dir, { recursive: true });
  console.log("Evidence:", dir);
  const save = (file, data) =>
    writeFileSync(
      join(dir, file + ".json"),
      JSON.stringify(data, null, 2) + "\n",
    );
  const run = {
    id,
    release,
    node: process.version,
    platform: process.platform,
    checks: {},
    state: "running",
  };
  const check = async (name, fn) => {
    const start = Date.now();
    try {
      run.checks[name] = { ...(await fn()), status: "pass" };
    } catch (error) {
      run.checks[name] = { status: "failed", error: error.stack };
      console.error(name, error);
    }
    run.checks[name].seconds = (Date.now() - start) / 1000;
    save("run", run);
    console.log(name, run.checks[name].status);
  };
  const command = async (name, command, args, env = {}) => {
    const child = spawn(command, args, {
      env: { ...process.env, ...env, TEST_DIR: dir },
      timeout: 420000,
    });
    let log = "";
    for (const stream of [child.stdout, child.stderr])
      stream.on("data", (data) => (log += data));
    const [code] = await once(child, "close");
    writeFileSync(join(dir, name + ".log"), log);
    assert.equal(code, 0, log.slice(-1800));
    return { log: name + ".log" };
  };
  try {
    await command("build", "npm", ["run", "build"]);
    Object.assign(run, snapshot());
    save("run", run);
    // Import the simulation only after compiling it.
    const { physics } = await import("./physics/riding.js");
    const { contacts } = await import("./collisions/platforms.js");
    const { combined } = await import("./integration/approach.js");
    const { fairness } = await import("./combat/fairness.js");
    const { fieldChecks } = await import("./multiplayer/field.js");
    const { handover } = await import("./multiplayer/handover.js");
    const { browserChecks } = await import("./integration/browser.js");
    await check("riding", physics);
    await check("contacts", contacts);
    await check("encounter", () => {
      const runs = combined();
      save("encounter", runs);
      return {
        launchCount: runs.filter((r) => r.shot).length,
        branches: runs.map((r) => r.mode),
      };
    });
    await check("fairness", fairness);
    await check("field", fieldChecks);
    const { economy } = await import("./economy.js");
    await check("economy", () => {
      const result = economy();
      save("economy", result);
      return result;
    });
    await check("faults", () => faults(dir));
    await serve(async (url) => {
      run.server = url;
      const suite = (name, ...argv) =>
        check(name, () =>
          command(name, argv[0], argv.slice(1), { TEST_URL: url }),
        );
      const completion = release
        ? suite("completion", process.execPath, "completion-test.js")
        : null;
      const network = check("handover", async () => {
        const rooms = await Promise.all(
          ["race", "coop"].map((mode) => handover(url, mode, release)),
        );
        save("handover", rooms);
        return {
          checkpoints: rooms.map((r) => r.observations.map((o) => o.label)),
        };
      });
      try {
        await suite("core", "npm", "test");
        if (release) {
          await suite("audio", "npm", "run", "test:audio");
          await suite("repairs", "npm", "run", "test:repairs");
          await suite("startup", process.execPath, "visuals.js");
          await suite("rooms", process.execPath, "rooms.js");
        }
        await check("browser", async () => {
          const { motion } = await import("./integration/tricks.js");
          const tricks = await motion(url, dir, release);
          const v = await browserChecks(url, dir, release);
          return {
            tricks,
            chromium: v.chromium,
            renderer: v.renderer,
            viewport: v.viewport,
            hiddenReadyDetected: v.hiddenReadyDetected,
            hiddenAlertDetected: v.hiddenAlertDetected,
            obstructionDetected: v.obstructionDetected,
          };
        });
      } finally {
        await Promise.all([completion, network]);
      }
    });
    verify(run, snapshot().build);
    run.artifacts = {};
    for (const file of readdirSync(dir, { recursive: true })) {
      if (
        !file.startsWith("challenges/") &&
        file !== "run.json" &&
        /\.(jpg|png|json|mp4|log)$/.test(file)
      )
        run.artifacts[file] = digest(join(dir, file));
    }
    if (release)
      save("review", {
        id,
        build: run.build,
        reviewer: "",
        m5: { verdict: "pending", notes: "" },
        tricks: { verdict: "pending", notes: "" },
        startup: { verdict: "pending", notes: "" },
        team: { verdict: "pending", notes: "" },
        scenes: Object.fromEntries(
          clips.map((n) => [n, { verdict: "pending", notes: "" }]),
        ),
      });
    run.state = release ? "awaiting review" : "development checks passed";
  } catch (error) {
    run.state = "failed";
    run.error = error.stack;
    process.exitCode = 1;
    console.error(error);
  } finally {
    save("run", run);
    console.log(run.state);
  }
}
