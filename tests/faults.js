import { readFileSync, writeFileSync, mkdirSync, cpSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { verify, suites } from "./evidence.js";
import { agree } from "./multiplayer/handover.js";

// Build separate, disposable modules under the private run folder. Never edit public/.
export async function faults(dir) {
  const src = readFileSync("public/sim.js", "utf8");
  const caught = [];
  for (const [name, find, replacement, file, fn, expected] of [
    [
      "dropped pedal",
      "r.tapGap < 30",
      "false",
      "economy",
      "economy",
      /double tap window/,
    ],
    [
      "sprint charge",
      "r.trickCharge - 0.25",
      "r.trickCharge - (r.sprint?1:0.25)",
      "economy",
      "economy",
      /sprint spent charge/,
    ],
    [
      "locked",
      "!signatureReady(r)",
      "false",
      "economy",
      "economy",
      /locked signature/,
    ],
    [
      "double bank",
      "r.score += points",
      "r.score += 2*points",
      "economy",
      "economy",
      /single payment/,
    ],
    [
      "uncapped",
      "Math.min(1800,",
      "Math.min(9999,",
      "economy",
      "economy",
      /charge cap/,
    ],
    [
      "negative bottles",
      "press & 256 && r.ammo",
      "press & 256",
      "economy",
      "economy",
      /bottle floor/,
    ],
    [
      "no rescue",
      "a.crash = 0.01;",
      "a.crash = 1;",
      "multiplayer/field",
      "fieldChecks",
      /boosted recovery missing/,
    ],
    [
      "wrong branch",
      "(i % 2 ? 1 : -1) * split(old)",
      "-split(old)",
      "multiplayer/field",
      "fieldChecks",
      /opponent left assigned fork/,
    ],
    [
      "reversed",
      "Number(!!(k & 2)) - Number(!!(k & 1))",
      "Number(!!(k & 1)) - Number(!!(k & 2))",
      "physics/riding",
      "physics",
      /steering direction/,
    ],
    [
      "landing",
      "Math.max(0, error - 0.25) * 0.36",
      "0",
      "physics/riding",
      "physics",
      /landing penalty/,
    ],
    [
      "wall",
      "if (hit && !r.wing)",
      "if (false)",
      "collisions/platforms",
      "contacts",
      /impact at|r.v > 16|r.v>16/,
    ],
    [
      "opponent",
      "const botAttack = bot &&",
      "const botAttack = false &&",
      "integration/approach",
      "combined",
      /AI launch missing/,
    ],
  ]) {
    const folder = resolve(dir, "challenges", name);
    const module = join(folder, "tests", file + ".js");
    mkdirSync(join(folder, "public"), { recursive: true });
    writeFileSync(join(folder, "package.json"), '{"type":"module"}');
    assert.equal(src.split(find).length, 2, "update challenge " + name);
    writeFileSync(
      join(folder, "public/sim.js"),
      src.replace(find, replacement),
    );
    cpSync("tests/" + file + ".js", module);
    const t = await import(pathToFileURL(module));
    assert.throws(t[fn], expected, name + " went undetected");
    caught.push(name);
  }
  const sample = {
    build: "fresh",
    checks: Object.fromEntries(
      suites(false).map((n) => [n, { status: "pass" }]),
    ),
  };
  const state = { t: 4, riders: [{ ammo: 2, score: 400 }] };
  agree([state, structuredClone(state)]);
  const divergent = structuredClone(state);
  divergent.riders[0].ammo--;
  assert.throws(() => agree([state, divergent]), /clients disagree/);
  caught.push("divergent remote ammo");
  Object.assign(sample.checks.browser, {
    tricks: { transitions: 72, rotations: 4, legSamples: 1152 },
    hiddenReadyDetected: true,
    hiddenAlertDetected: true,
    obstructionDetected: true,
  });
  sample.checks.encounter.launchCount = 6;
  Object.assign(sample.checks.economy, {
    IN05: { duration: 286 },
    TR03: { landings: 0 },
  });
  assert.throws(() => verify(sample, "fresh"), /missing economy trigger/);
  sample.checks.economy.TR03.landings = 4;
  verify(sample, "fresh");
  assert.throws(() => verify(sample, "old"), /stale build/);
  sample.checks.riding.status = "skipped";
  assert.throws(() => verify(sample, "fresh"), /required check/);
  sample.checks.riding.status = "pass";
  sample.checks.encounter.launchCount = 0;
  assert.throws(() => verify(sample, "fresh"), /missing launches/);
  return { caught: [...caught, "stale build", "skipped", "zero launches"] };
}
