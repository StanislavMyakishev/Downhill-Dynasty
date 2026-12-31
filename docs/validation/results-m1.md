# Milestone 1 · Riding, collisions and combat

Candidate 2026-12-29T01-30-00.621Z (local evidence) · build `2f7909a104b7b6997df4211074853434d56c7eafac4186d961ff45687adb5a37`. See the recorded review (local evidence) and verification (local evidence). The [us1 report](results-us1.md) preserves the earlier 61 cases. AI04, MX01 and QA01 extend that inventory.

## Confirmed defects and retests

| Rule | Before | Change and test |
|---|---|---|
| A3 · Protection | Knockdown (local evidence) allowed a second attacker at step 269 after the hit. Stagger alone retained protection. | Preserve the combat deadline through remount. Both paths reject at 269 and 299, accept at 300 and 301. Lava still burns at 269 after a fall. |
| C1 · Contact | Approach at 540 m (local evidence) crashed on equality at 5.5 m/s. | Allow rounding error at the threshold. In 36 impact cases only the 12 above the limit cause falls. All 72 corner approaches agree with the sampled footprint. |
| C3 · View | Slide frame 41 (local evidence) shows the wall filling the view after the bike clears it. The new assertion (local evidence) fails at tick 201. | Keep the lens on the open side. Compare the same frame after repair (local evidence). A hidden upright rider now fails the browser suite. |

## Measured behavior

- **R1–R3.** After half a second from 16 m/s, pedal, coast and brake reached 17.76, 15.78 and 8.01 m/s. The three lip apexes were 0.61, 2.01 and 4.18 m. The matched clean landing retained 16.00 m/s against 14.44 and 14.74 m/s with lean. The over-rotated charged jump bailed.
- **A1–A2.** In six armed branches rider 4 targeted rider 0 at step 10. HUD pixels appeared at 10 and remained through 61. The first sampled composite with the alert was step 11. Resolution at 62 left 51 steps, or 850 ms, from that sample. The latest successful steering input in this sweep was zero-based index 46. This measures simulation time in the fixture. The control had no launch. Each exposed hit awarded 400 once. The evasions denied the reward.
- **X1.** Seven traces (local evidence) repeated exactly. The glancing contact began at step 132. The hard impact was at 119 and recovery at 200. Late steering caused a fall at 62 and recovery at 142. The airborne escape jumped at 44 and landed at 95.
- **QA01.** The checks rejected reversed steering, missing landing cost, ignored wall contact, disabled opponent launch, hidden warning, obstructed exit, stale build, skipped suite and zero launches. A missing reviewer also prevented approval.

## Reproduction and limits

The pre-change snapshot (local evidence) and suite exits (local evidence) cover core, audio, pose and multiplayer completion on an isolated port. The candidate uses Node 22.8.0, installed Chromium headless shell 1193, an 800 × 600 browser and 600 × 450 composites. The four-tab test uses 640 × 480. The exact browser version and WebGL renderer are recorded in the manifest. Nested npm emitted a Node compatibility warning. Use a matching npm and Node pair for fresh installs.

The fixtures set initial positions, speed and equipment and pass real simulation states to the renderer. The tests cover the resulting decisions and visible feedback. They cannot establish encounter frequency, uninterrupted visibility between samples, physical controller feel, GPU pacing or retail-disc equivalence. Both course lengths have automated four-client race and co-op runs. The visual sample covers selected sections of each course. Deployment is unchanged.
