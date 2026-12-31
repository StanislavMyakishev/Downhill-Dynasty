# Tutorial and training

These are local teaching aids for Downhill Dynasty. [Controls](controls.md) define the actions. [Riding](physics.md) and [economy](economy.md) define what earns a landing. The tutorial does not award points or change any input. The catalogue uses rendered frames from the project's animation review (local evidence). Only the packaged demonstration images ship with the game.

## T1 · Learn one action at a time

**IN08.** On a first solo race, show at most one contextual cue. A press in the countdown hides the pedal cue only while held. Once racing, check actual inputs, sprint, steering, ramp distance, takeoff, pose, descent, bank, combat, recovery and Signature readiness. Prioritize landing over more tricks. An incoming shot or lava takes precedence over routine coaching. A failed landing keeps the landing lesson eligible. The [coach](../../public/lessons.js) reads current bindings, including Legacy. Never display it in multiplayer or training.

Skip tips on a cue or from the solo pause menu. A completed race or explicit skip disables coaching for later runs on this browser origin. Restart tutorial in the solo pause menu to clear progress. Without browser storage only the current page can remember a choice. Leaving before a finish without skipping restarts the lessons next run.

## T2 · Repeat the same jump

**TR10.** Open Training and select one of eight poses or four rotations. [The training view](../../public/training.js) plays a silent demonstration, shows the current keyboard chord and gives the base score. A landing can pay more because of hold time or rotations. The game uses a separate single-rider instance at 32 m and 21 m/s. Charge for 52 fixed steps and release automatically at the first lip. Unlimited stamina and optional full starting charge apply only to this instance. Off means start empty. At 0.4×, wall time changes while physics stays at 60 steps per simulated second.

After takeoff the normal simulation handles input, rotation, charge, scoring and crashes. A successful attempt requires the exact selected pose or signed rotation and a safe touchdown. A different trick can earn points without meeting the target. For a held pose or unfinished rotation on touchdown, show the relevant timing correction and no award. Enter retries with a fresh instance. Replay rebuilds the last attempt with the same starting charge and recorded input at each step. The replay is local and is replaced by a retry or another drill.

## Verification

Run [simulation checks](../../tests/training.js) with `node tests/training.js` and [browser checks](../../tests/integration/training.js) with `npm run validate`. Check the 12 successes and full final-state equality on replay. Exercise early countdown release, skipped tips after reload, changing mappings, restart, image decoding, slow playback, a missed trick, late pose release, late rotation and locked Signature. Inspect the new menu, prompt, catalogue, input highlight and result in every release review.
