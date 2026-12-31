# Release checklist

Use this checklist for **every** release candidate. Keep the candidate identity and verdicts together in its private run directory. The [results](results.md) link the completed reviews. This is a local release rule. No deployment job is configured here.

## Capture and inspect

1. Run `npm run validate -- --release` from `summit/` using the [setup instructions](README.md). Save the printed directory. Any failed, blocked or missing required suite stops approval. Investigate `run.json` and its logs. Rebuild and repeat after any repair.
2. Confirm browser, renderer, viewport, build ID and course lengths. Check ordinary startup in menu, gate, play and online PNGs. Require a visible player and readable instruments after entering play. Check room start and completion logs separately.
3. Review each recording in sequence at its encoded rate, then inspect adjacent frames around every flag in `vision.json`, warning, contact, touchdown and return to control. For JPEG sequences display 12 frames per second. Each frame samples five 60 Hz simulation steps. Frame 1 corresponds to step 1. Keep input indices separate from simulation step numbers.
4. Check `handover.json` for the two survivors and fresh rematch inputs. Verify the boost appears on both clients in `rooms.log` and inspect the team's receiving rider in `recovery.png`. Require a readable notice, restored rider and usable lane.
5. Record the reviewer, method, any limitations and the observations in the generated `review.json`. Give `startup`, `team` and each scene a `verdict` and specific `notes` naming a frame or event and its outcome. Use `pass` only with supporting evidence. Leave uncertain scenes pending. Record failures and preserve their clips. Do not edit the manifest or replace failed recordings.

| Clip | Check before approval |
|---|---|
| sprint | Active label, depletion, return to stamina and visible refill. Keep MPH and position readable. |
| locked, signature | Repeat the same input. Only the ready rider may show the pose and bank 1000. |
| combo, bail, saved | Release for 525, hold for a lost chain and rank loss, then compare Quick Mount. Check the gold cue at each transition. |
| airFinish | Follow the rider beyond the banner. Time stays fixed while 400 settles once. |
| rescue | Observe the top-rank refill, teammate crash and rescue. The payer keeps two. Check both screens separately in rooms. |
| clear | Warning and marker precede steering. The dodge keeps a usable line. |
| control | Same path without incoming warning or reward. |
| hit | Exposed rider staggers once. The warning clears. |
| late | Late steering leads to a fall. The player reappears in an open lane. |
| jump | Rider evades vertically, returns to ground and gets no hit against them. |
| slide | The rider skims the wall and remains visible through the trailing corner. |
| hard | Bike separates on impact. The rider regains a visible route. |
| front | The blocking face is legible before impact and recovery clears it. |
| lip | The approach, takeoff, apex, landing and exit remain intelligible. |
| left, right | Follow both routes through each edge and back to the merge. Check the actual line beyond a crest when a forward probe fails. |
| cave | The track and hazardous margins remain distinguishable. |
| passLeft, passRight | A faster rider comes past the braking player and continues on the chosen side of the fork. Check for sudden lane changes or an obscured player. |

A covered exit when control returns or a hidden upright player fails review. A surface occluding a probe below a drop warrants inspection. Explain which lane is usable and when it becomes visible. The same applies to a probe directed into a solid obstacle.

## Verify the decision

Replace `RUN_ID` with the directory name printed by the runner.

```sh
run=../Review/validation/RUN_ID
npm run validate -- --check "$run"
node docs/validation/report.mjs "$run"
```

The capture state stays `awaiting review` in the original manifest. The first command verifies the separate decisions, current build, checks and recorded files. The second uses that verification to generate coverage and backlog. Require both commands to pass and resolve any remaining core violation before declaring readiness. Record the result in [results](results.md). A replacement build needs its own review. Hardware pacing, controller feel, public network quality and retail timing require separate evidence.

For the long finish, check frames 16–21 individually. Reject any water covering the rider or touchdown, even if a center-point test passes. Check the credited amount on the first settled frame. Keep failed footage and its rejection separate from any replacement build.

## Trick movement

Review `tricks.mp4` at 30 fps separately from the 12 fps scenes. Each segment lasts 42 frames. Check the first four poses, advanced chain, forward flip, backflip, left spin and right spin. Watch hands and feet during the changes, especially Cliff Hanger, Bar Hop and the return to riding. Use `transitions.json` for the 72 ordered pairs. Record the observation in `review.tricks` before verification. Cuts separate independent jumps.

Review One Legger on its own and through the first chain. Inspect frames 10–17 of `tricks.mp4` from the last extended pose to standing on the bars. Reject crossed knees, inverted shins or either foot missing its side of the handlebar. Check `legs.json` for all 1,152 sampled states. The next move begins at frame 18.

## Milestone 4 controls

Inspect the four riding hints in menu.png, saved presets and shared actions in riding.png and tricks-guide.png, and the difference between paused.png and online-menu.png. Verify rooms.log reports released controls and continuing server time. Record these observations in startup and team notes.

## Milestone 4 tutorial and training

Review tutorial.png for one cue beside a readable countdown. Check catalogue.png for pose, currently assigned keys, score and assists. Check practice.png for active key feedback and a visible landing line. Verify landed.png presents points and enables replay. Confirm rooms never show coaching. Record the review with startup observations.

## M5 impact review

Check fit.json for 288 positive clearances and m5.json for 150 deterministic cases and 960 state records. Review m5.mp4 at 30 fps. Eight two-second segments show frontal, oblique, both lateral contacts, graze, held landing failure, deployment and return. The tick label resets per segment. Inspect every impact, closest wall clearance, rest and first steerable frame. Require no lost rider during the fall, missing failure indication, unearned escape, inverted side impulse, stuck controls, sudden aircraft substitution or retained flight rig. Compare against the longer standard front and hard recordings. Record specific observations in review.m5. Re-run the candidate check after recording all verdicts.

Run `node docs/validation/m5-challenges.mjs "$run"` after verification to exercise assembly faults and evidence integrity on disposable copies.
