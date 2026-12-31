# Downhill Dynasty validation

Start with the [principles](../principles/gameplay.md), [results](results.md) and [coverage by case](coverage.md). Each case links to the [reference and procedure](reference.md). The [backlog](backlog.md) distinguishes design decisions from incomplete evidence. The [case catalog](cases.json) retains the original IDs and their historical findings.

## Run locally

From `summit/` use Node 20 or newer. Install locked dependencies with `npm ci --include=dev`. Run `npx playwright install chromium` or set `CHROME` to an installed Chromium executable. FFmpeg with libx264 makes MP4s from the JPEG sequences. Release verification requires both the MP4s and numbered frames at 12 fps.

```sh
npm run validate
npm run validate -- --release
```

The first command builds, runs focused tests, starts a loopback server on an allocated port and runs the existing core tests plus browser probes. The second includes audio, poses, startup, four browser clients, four multiplayer finishes and the full recording set. Each command prints a unique evidence directory under `../Review/validation/`. Neither needs an existing server. A standalone `npm test` still expects a running game. Set `TEST_URL` for a nondefault server and `TEST_DIR` for standalone screenshots.

The runner checks the served entry points against local bytes. It fingerprints the simulation, generated JS, application, test code, assets, package files, catalog and report generator. Markdown and reviewer decisions are separate from that fingerprint. Repeat checks after any build change. Preserve the prior run directory.

## Interpret the evidence

- `run.json` records the build, environment, suite results and artifact hashes. Inspect individual logs on failure. A missing dependency blocks a result. An absent expected event is a regression until diagnosed.
- `economy.json` records full-reserve depletion and four paired jump traces. Verify takeoff, pose, settlement, the following attempt and charge with the [economy rules](../principles/economy.md).
- `encounter.json` stores the seven starting states, event streams and tick traces. See [X1](../principles/gameplay.md#x1--shared-encounter) for the columns. For the first divergent tick compare input, position, velocity, timers and event owner.
- `handover.json` records race and co-op transfers, controls, events and player slots at the matched checkpoints. The release run includes settlement and the next race. See [multiplayer principles](../principles/multiplayer.md) for field and assistance measurements in `run.json`.
- `vision.json` records rendered samples and visibility flags. Intervals end on the first clear sample. The time between samples limits precision. Inspect the corresponding JPEGs and adjacent motion. Follow the [release checklist](release-checklist.md) for every candidate.
- `challenges/` holds intentionally broken simulation copies. A successful challenge means the targeted assertion rejected that copy. The browser also tests a missing warning and an obscured exit.

For a development report, run `node docs/validation/report.mjs ../Review/validation/RUN_ID` with the printed directory. Release reports require completed review. Running without a directory intentionally resets current columns to unverified. These reports summarize suite evidence and never execute the game. A suite pass only covers the stated checks within each case. Document changes to thresholds and deliberate differences in the system guide before updating expectations.

The browser suite also measures [trick movement](../principles/physics.md#r4--trick-motion-follows-input-smoothly). Inspect `transitions.json` for first-step movement, maximum movement and total displacement from the starting pose in metres. In each release run, inspect `tricks.mp4` at 30 fps and record the `tricks` verdict separately from the other clips.
