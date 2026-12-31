import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { snapshot, verify, read, ready, suites } from "../../tests/evidence.js";
const dir = process.argv[2] && resolve(process.argv[2]);
process.chdir(fileURLToPath(new URL("../../", import.meta.url)));
const path = "docs/validation/";
const cases = read(path + "cases.json"),
  ref = readFileSync(path + "reference.md", "utf8");
assert.equal(new Set(cases.map((c) => c.id)).size, cases.length);
const run = dir && read(join(dir, "run.json"));
let heading =
  "No run selected. Historical results appear only in the baseline column.";
if (run) {
  verify(run, snapshot().build);
  assert(["awaiting review", "development checks passed"].includes(run.state));
  if (run.release) ready(dir);
  heading =
    "Run `" +
    run.id +
    "` · " +
    (run.release ? "release review complete" : "development checks only") +
    " · build `" +
    run.build.slice(0, 12) +
    "`";
}
let table =
  "# Coverage by subsystem\n\n" +
  heading +
  "\n\nA suite pass applies only to the automated portion of a case. Manual work and missing features remain separate. See [principles](../principles/gameplay.md) for what each check establishes.\n\n| ID | Behavior | Baseline us1 | Evidence in selected run | Source | Entry point | Repeat |\n|---|---|---|---|---|---|---|\n";
const groups = { Gap: [], Review: [] };
for (const c of cases) {
  assert(
    ref.includes("### " + c.id + "\n") &&
      (!c.history || ref.includes(c.history.actual)),
    c.id,
  );
  assert(existsSync(c.owner));
  if (c.command.startsWith("node ")) assert(existsSync(c.command.slice(5)));
  assert(c.checks.every((k) => suites(true).includes(k)));
  const done =
    c.checks.length && c.checks.every((k) => run?.checks[k]?.status === "pass");
  let state = done
    ? "Passed · " + c.checks.join(", ")
    : c.checks.length
      ? "Not run"
      : "Manual";
  const resolved=done && ["IN05","TR03","CB05","PK02"].includes(c.id);
  if (!resolved && c.history?.status === "Gap") state = "Feature gap";
  if (done && c.id === "IN03") state = "Simulated only";
  if (done && c.id === "VI03")
    state = run.release ? "Reviewed clips" : "Sampled only";

  if (done && c.id === "MP03" && !run.release) state = "Handover only";
  if (done && c.id === "AI03") state = run.release ? "Fork and pass reviewed" : "Simulated only";
  if (done && c.id === "AI01") state = "Controlled attack passed";
  table +=
    "| [" +
    c.id +
    "](reference.md#" +
    c.id.toLowerCase() +
    ") | " +
    c.title +
    " | " +
    (c.history?.status || "New") +
    " | " +
    state +
    " | " +
    c.source +
    " | [" +
    c.owner +
    "](../../" +
    c.owner +
    ") | " +
    (c.command || "See procedure") +
    " |\n";
  if (
    !resolved && groups[c.history?.status] &&
    !(done && ["CL07", "TR08"].includes(c.id)) &&
    !(done && run.release && ["VI03","AI03","MP03","MP04"].includes(c.id))
  )
    groups[c.history.status].push(c);
}
let queue =
  "# Remaining decisions and checks\n\n" +
  heading +
  "\n\nP1 affects control, score or race outcomes. P2 covers presentation and broader scope. New features require a design decision.\n";
for (const [state, items] of Object.entries(groups)) {
  queue +=
    "\n## " +
    (state === "Gap" ? "Feature differences" : "Evidence still needed") +
    "\n\n";
  for (const c of items.sort((a, b) => a.priority.localeCompare(b.priority)))
    queue +=
      "- **[" +
      c.id +
      " " +
      c.title +
      "](reference.md#" +
      c.id.toLowerCase() +
      ") · " +
      c.priority +
      "** " +
      c.history.actual +
      " " +
      c.expected +
      "\n";
}
writeFileSync(path + "coverage.md", table);
writeFileSync(path + "backlog.md", queue);
console.log(cases.length, "records verified", heading);
