# Downhill Dynasty · Milestone 4.1–4.7

[Controls](../principles/controls.md) · [Economy](../principles/economy.md) · [Coverage](coverage.md) · [Backlog](backlog.md) · [Milestone 2](results-m2.md) · [Initial research](results-us1.md)

## Tutorial and training · 2026-12-30T14-21-12.015Z

The first-race cue (local evidence) sits beside the countdown. Training (local evidence) demonstrates all twelve moves. The live practice HUD (local evidence) highlights J for One Legger and asks for release on descent. Landing (local evidence) banks 118 points in the scripted example. The local real-time Chromium preview also landed No Hander for 400 and replayed the same score.

Build `6841626d4a80` passed development (local evidence), release (local evidence) and visual review (local evidence). IN08 and TR10 cover the [teaching rules](../principles/training.md), all 12 target landings and deterministic replay. The 1,155 scripted gameplay images matched the previous build byte for byte. Tutorial and practice have their own captures. Browser checks use keyboard input, including a real-time preview smoke test. They do not measure first-time player comprehension or physical controller feel.

## Controls release · 2026-12-30T12-33-40.253Z

Build `5f011062a2d2` passed 10 development groups (local evidence), 15 release groups (local evidence) and the review gate (local evidence). The catalog has 66 records including open work.

The menu (local evidence) leads with pedal, steering, brake and jump. F1 opens riding (local evidence) and trick bindings (local evidence). Checked preset persistence and conflict rejection. Solo pause froze time. The online menu (local evidence) released input while the race continued. Both clients saw the subsequent rescue.

All 1,155 recorded gameplay frames and joint traces matched the previously reviewed animation build (local evidence) under identical simulation inputs. The current visual review (local evidence) used scripted Chromium sessions. Physical controller feel and browser shortcuts on other platforms remain manual checks.

## Full trick review · 2026-12-29T22-30-59.483Z

All ten development groups passed (local evidence), including 72 transitions, four rotations and 1,152 leg samples. See the [review criteria](../principles/physics.md#remaining-tricks), reel (local evidence) and individual clips (local evidence). The first two comparisons use the original One Legger baseline. The other ten use the subsequent build. The 360s retain their original direction. These are isolated animation reviews. The subsequent release review for this animation build passed on 2026-12-29T22-33-01.335Z.

## One Legger and Cliff Hanger · Development build cfacc116ff03

Before and after at quarter speed (local evidence) · Knee placement comparison (local evidence)

The first sequence shows the return to the pedals. The fully extended One Legger frame is identical in both recordings. At 4.4 seconds the second sequence begins, showing the switch to Cliff Hanger.

The previous preview switched from One Legger to Cliff Hanger on frame 11. The old standing pose (local evidence) had the left knee 5.9 cm across the bike's centreline and the right knee the same distance across the other way. The motion test measured how far the joints travelled and missed this inversion. The updated standing pose (local evidence) raises the hips, places each foot over its own grip and guides the knees forward as the rider stands up. One Legger keeps its extended stance. The free knee now opens on the way back to a high pedal.

The development suite (local evidence) passed all ten groups. The new anatomy check (local evidence) sampled 1,152 states across six directed transitions, 16 crank angles and 12 steps. Knee centres stayed at least 31.1 cm apart from One Legger to Cliff Hanger and 21.9 cm apart when returning to the pedals. All 72 pose transitions and four rotations passed. The [rule](../principles/physics.md#one-legger-and-cliff-hanger) covers contact and joint placement alongside smoothness. Scoring and simulation are unchanged.

The release attempt (local evidence) failed the handover, combat and rematch assertions during multiplayer testing. The run was stopped after those failures. This build has no release approval. The previous build's review below covers only its own fingerprint.

## Trick animation update · 2026-12-29T21-07-24.444Z

Before and after (local evidence) · 30 fps game view (local evidence) · [Movement rules](../principles/physics.md#r4--trick-motion-follows-input-smoothly) · Review (local evidence) · Verification (local evidence)

Both development (local evidence) and release (local evidence) passed on build `fa751b01dcf2`. The previous renderer (local evidence) exceeded the motion bounds on 72 of 72 directed pose changes. The updated renderer (local evidence) passed all 72. Peak displacement of a tracked joint relative to the rider root dropped from 2.167 m to 0.366 m per 60 Hz step. On the first step it peaked at 0.0643 m. All four signed rotations eased into and out of a full revolution. Interrupted poses produced matching joint positions at 20, 30 and 60 draws per second.

A paired simulation replay (local evidence) compared 216,320 steps against the prior build, excluding only the new visual history. All gameplay fields matched across 936 clean and 416 failed attempts. Snapshot checks (local evidence) sampled 1,200 interpolated states locally. Review used software Chromium, automated playback and selected frame inspection. Physical hardware and wide-area network performance remain unverified.

## Previous candidate 2026-12-29T16-54-59.866Z

The development run (local evidence) and release run (local evidence) share build `399095703f7a183a0d4720b0929ba5a5f4d3edaeb17e2a49156be4d98e13a1b6`. The catalog still has 64 families. A local pass covers only the named checks. Open features remain in the backlog.

All 10 development groups and 15 release groups passed. The review covered 22 clips with 903 frames at 12 fps. The 75-second reel (local evidence) is silent. Automated real-time playback and selected frame inspection found no remaining hidden rider samples. The review (local evidence) accounts for 25 forward visibility flags, including 11 during the finish orbit after steering ends. The final build and artifact check passed on Node 24.18.0 with Chromium 140 and SwiftShader at 800 × 600.

## What changed

**E01–02.** The pre-change replay (local evidence) recorded an uncharged Signature worth 1000, 231 pending from three 100-point entries, an automatic rank and boost at 750 and a power pickup worth two bottles and 375 charge. Negative report checks (local evidence) reject a stale build, a skipped suite, a missing sprint or zero landings. IN05 and TR03 retain their original gap findings. New evidence changes their current status and removes them from the open list.

**E03–07.** On matched approaches (local evidence) starting at 37 m and 22 m/s, all three riders had 1642 charge after 32 steps on both routes. Coasting reached 48.35 m, normal pedaling 48.97 m and sprint 49.68 m. The sprinter retained 90.25 stamina. In a separate low-charge run starting at 110 m and 16 m/s, a full sprint spent its reserve in 286 steps over 127.35 m. Input checks cover aliases, queued releases, 29–31 step gaps, 59–61 step holds and the 10-unit boundary.

**E08–11.** The four jump traces (local evidence) distinguish the takeoff tick from acceptance and settlement. Normal pedaling took off at step 35 and landed at 81. Sprint took off at 33 and landed at 82. Both paid 1000 once and finished at 1800. Holding through impact lost the award, left 1341.25 charge and locked the following attempt. A clean ordinary move paid 100. A separate exact-boundary check starts at 1500 and banks 1000 with 300 usable meter space. Ordinary repeats pay 100, 75, 50, 25 and 25. A two-pose 350 subtotal pays 525. The original four-pose hold fixture pays 2185.

**E12–13.** Check all five ranks, manual reset, protected and unprotected fails, walls, lava, flight and both finishes. A supplemental run (local evidence) confirms that occupied lanes moved the saved rider back to 560 m and that holding Signature at glider entry paid nothing. The first release review (local evidence) rejected the submerged landing (local evidence). A subsequent high-speed probe exposed insufficient runout. The intermediate run was invalidated when the build changed. The beach now levels out beyond the line. At 36 m/s the 2400 m stress fixture traveled another 90.06 m with at least 1.64 m above water, with the original time preserved. The replacement frame (local evidence) shows the corrected landing.

**E14–17.** A rider carrying one bottle through the 420 m stamina pickup can now fund one rescue, previously three, in the controlled comparison (local evidence) on both courses. A top-rank upgrade restores three. Assistance and a throw spend two in order. With one left, assistance wins and creates no extra projectile. Handover (local evidence) confirms a sprint after a batched release and press in both modes. The co-op recovery appeared in the next broadcast, 0.05 seconds after the downed state. Both rematches showed cleared input at 0.15 seconds. The four-client finishes (local evidence) compare balances, controls, event sequence and results at matching server times.

**E18–20.** Review notes (local evidence) · Silent recordings (local evidence) · Final verification (local evidence). Deliberate changes to tap detection, charge spending, pose gating, score, cap, bottle floor, ready cue and one remote balance were caught. The browser checks the gold cue from HUD pixels while muted. Individual economy steps supplement the 12 fps footage.

## Limits

Local checks use loopback WebSockets, simulated controller input and software graphics. Physical controller timing, hardware pacing, WAN latency and uninterrupted original US retail play remain unverified. In particular, repeat Signature activation, meter timing and the local combat and crash tuning need retail comparison. The first recommended comparison is an uninterrupted ready jump with a hold, a second press and a subsequent clean landing. No deployment was performed.

## Flight rig and saddle · 2026-12-30T14-53-12.715Z

Build `cee313949e72` passed development checks (local evidence). RD06 samples 65 deployment positions in both directions using fixture hubs. The slow-motion preview (local evidence) pairs the real rig with the chase camera using scripted course positions. The middle of flight is omitted. The saddle comparison (local evidence) shows the charged pose. In the central strip within 45 mm of centre and 140–240 mm behind the origin, the highest saddle vertex was 784 mm. The lowest sampled rider vertices above 600 mm were 816, 826, 810 and 808 mm at rest, pedaling, charging and landing. This sample does not rule out contact elsewhere. Release review remains separate.

## M5 · Wall failures, fall response and rider fit

Build `4f312f4b9706` passed development (local evidence), all 15 release suites (local evidence), and candidate verification (local evidence). The isolated build was copied back and verified against the workspace fingerprint. The comparison (local evidence) pairs identical scripted approaches at 12 fps. The labeled reel (local evidence) shows eight live simulation fixtures at 30 fps. Cuts separate fixtures.

- A01. The baseline (local evidence) lost both bodies from view during the frontal fall. The old failure (local evidence) retained 0.383 s of stagger. An intermediate change broke a two-rider chain crash. Restoring the established combat impulse fixed it without changing the assertion. The intermediate camera run still showed a rotating bike against the wall. The replacement candidate resolves front extent and settles on the ground.
- A02. Before (local evidence) 14 of 288 central envelopes overlapped, worst by 13.6 mm during kick. After (local evidence) all positive, minimum 6.4 mm. This measures one current fit class and a central strip. It does not certify every possible triangle pair.
- A03. Impact matrix and gameplay ticks (local evidence) include 150 twice-replayed approaches and 960 camera states. The snapshot exercise (local evidence) drove actual client interpolation with paired simulated snapshots three ticks apart. Four sequences covered front, side, launch and return. This is separate from the real loopback four-client room tests. No WAN claim.
- A04. Additional camera sweep (local evidence) projected the moving pelvis during crashes, plus centre and ±0.7 m ahead on 2,770 ticks. No rider point failed. All three forward rays missed together at left and right 186–198, and right 313–319, 415–420 and 454–468 (zero based). The lower landing continues beyond those deck lips. Standard crash flags often follow the abandoned impact point. The first 0.43 s freeze flag in the M5 reel corresponds to settled bodies, with the timer advancing and recovery visible at tick 93. Similar short plateaus occur before remount in hard, late and front.

Review method was native-speed automated decoding with black and freeze detection, plus visual inspection of sampled event sequences and adjacent frames. No independent human viewing, full body mesh certification or physical device timing is implied. The engineering release check is distinct from complete roadmap certification. Still open for that broader claim are exhaustive body and equipment contacts, independent visual review and live remote flight under variable latency. The [supplemental challenges](m5-challenges.mjs) detected a substituted wheel, jammed panel, stale deployed assembly, missing reel, dropped frame and out-of-order tick. See the challenge log (local evidence).

## M5.1 · Private rooms on local staging

Build `5c24313cc059` passed development (local evidence), 15 release suites (local evidence), candidate review (local evidence) and six supplemental M5 challenges. The [local qualification report](../private-alpha.md) records room access, input ordering, the 12-case multiplayer matrix and measured delay profiles. Host and guest recording (local evidence) pairs 43 sampled browser captures with invitation masked. The local browser uses the loopback mode. A separate disposable TLS test exercised the private-key path. Public deployment and independent networks remain deferred by request.
