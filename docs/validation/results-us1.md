# Results for run us1

61 scenario families cover the researched areas. **32 passed local checks, 2 failed then passed after fixes, 11 need more evidence and 16 describe feature gaps.** The count measures this inventory. It cannot establish complete equivalence to a retail disc.

## Confirmed repairs

- **IN01 · P1.** Hold W and ArrowUp, then release W. The old handler cleared the shared pedal bit while the arrow remained pressed. The new handler tracks physical keys, recomputes active actions on release and clears state on blur and race start. The input test exercised both release orders for all four pairs and blur. It runs the handlers in a Node context. Physical keyboard rollover is outside this check.
- **CB04 · P1.** With combat rank five and no bottles, the old instrument read ×0 while the simulation selected stick. It now shows STICK. Two bottles still show ×2. The test compares canvas text calls with the selected attack. Attack rules and ammunition costs are unchanged.

The private evidence folder is us1 (local evidence). See input-before, input-after, validation-before, validation-after and extra. Original client files and SHA-256 manifests preserve the comparison. No deliberate art differences or game rules were changed.

## Checks and environments

| Check | Baseline | Final |
|---|---|---|
| TypeScript build and asset preparation | Passed | Passed |
| npm test | Passed existing assertions | Passed including new cases and expanded rerun |
| Audio and commentary | Passed after browser selection | Passed, including 104 voice lines |
| Runtime and pose sampling | Passed after browser selection | Passed across five draw schedules |
| Four-client completion | Passed | Passed race and coop at 750 and 2400 m |
| Browser smoke | No initial comparison | Solo, nine fixed scenes and four-tab startup completed |

Node 18.19.0 was available here. The first browser launches requested unavailable shell 1194. The rerun used CHROME with installed shell 1193 and software rendering. Initial failed launches remain in pre-status. See audio and repairs for the successful retries, final-status for the four final exit codes and recheck for the extended test rerun.

Port 4187 was occupied. Isolated temporary copies used 14872, 14873 and 14874 for baseline, intermediate and final runs. Only harness port and capture destinations changed in those copies. The existing server was left alone. Restart your running game from the updated folder to ensure it serves the reviewed files.

## Remaining uncertainty

The reference is the US PS2 release. Evidence came from the manual, public technical research and local tests. No controlled US disc replay was available. The edited reference frames cannot establish exact timing. Local fixed scenes demonstrate visibility at selected instants. They cannot certify continuous camera clearance, controller feel, every animation, spoken clarity or hardware frame pacing.

Prioritize continuous platform corner and camera checks, multiplayer handover, and physical input testing. Decide separately whether signature eligibility, sprint economy and progression belong in this game. See the [backlog](backlog.md) for all remaining cases.
