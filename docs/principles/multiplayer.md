# Multiplayer, recovery and AI routes

A rider should keep control when someone leaves, see help arrive and recognize a rival passing on a plausible line. These rules describe local play in Downhill Dynasty. The US PS2 reference does not specify the behavior of our WebSocket rooms. The [research notes](../validation/reference.md#ai03) document the limits of the pathing comparison.

## M1 · A departure preserves the race

**MP01–MP03.** The server owns the race. Before starting, the first connected player hosts and vacant places close up. Two to four people can start. During a race, a departure leaves the rider in the simulation with neutral input. Surviving players retain their indices and only the first connected player hosts. Empty rooms close. Reconnection and host migration between servers are outside this model.

A request to start from a guest or while another connected rider is still finishing cannot change the active controls. The server and HUD use one readiness decision. Require at least two connected players, each settled for more than two seconds. A departed rider still coasting cannot hold up the rematch. On a valid start, compact the roster and clear every stored input. The first active tick must remain neutral unless fresh controls arrive.

[Server](../../server.js) · [Client](../../public/game.js) · [Handover test](../../tests/multiplayer/handover.js). Compare both surviving clients at matching simulation times. Require identical game state including events and counters. Check each socket's player index separately. A difference of one bottle fails. Use the longer release run to verify the post-finish rematch. [Four-client completion](../../completion-test.js) checks race and co-op at both lengths.

## M2 · Team help reaches the downed rider

**MP04.** In co-op an active human with ammunition can press Q once to spend one bottle. The two-second boost applies to human slots. A fallen teammate becomes eligible for normal recovery within two simulation steps. Processing order can account for one step. The occupancy rule in [C2](collisions-camera.md#c2--recovery-returns-control) still applies. The boost cannot force an unsafe recovery.

Compare assisted and unassisted resets in both payer orders. Check one burst event, one recovery, ammunition, cleared debris and no boost to bots. Hold Q, release and retry at zero. Race mode must not consume ammunition for Q. Repeat with a real pair of network clients. Require both to observe the same reset, burst and recovery. The [browser check](../../rooms.js) observes the payer and teammate HUD calls and captures the receiving rider. The bilingual team notice uses the normal event window of 1.32 s. A targeted warning, crash or active trick can take priority.

[Simulation](../../sim.ts) · [Field tests](../../tests/multiplayer/field.js) · [Live checks](../../tests/multiplayer/handover.js). The test with recovery acceleration removed must fail even if the boost animation and event still play.

## M3 · Opponents make progress on both branches

**AI02–AI03.** With the human centered, every opponent must finish both course lengths within 12,000 simulation steps. Both signs of the fork must be occupied at 550 m. Between 425 and 665 m flag repeated falls by one bot within 2.5 m of an earlier fall and any ordinary lateral step of 0.35 m or more. Exclude fall and respawn transitions from the lateral limit. These are local regression limits. A single obstacle impact is permitted.

Start an opponent at 500 m and 22 m/s behind a braking human at 506 m and 6 m/s. Compare a human following the bot's intended line and the mirrored control. Use bot 1 for the right fork and bot 2 for the left. The bot must pass within 60 steps and reach 665 m within 800 steps. Require the chosen sign through 530–580 m and a maximum ordinary lateral step below 0.30 m in this fixture. Count samples closer than 1.25 m longitudinally and 0.76 m laterally. Only the blocking run may contain those samples. This is a proximity measure. It does not count distinct collision events or prove intelligent avoidance.

Repeat the [field tests](../../tests/multiplayer/field.js) and compare results. The [negative tests](../../tests/faults.js) force the same branch and change remote ammo independently. Inspect both passing recordings. Alternating target lanes and steering oscillation remain intentional. There is no verified retail strategy or difficulty match.

Run `npm run validate` for the short checks and [the candidate review](../validation/release-checklist.md) for all network and visual evidence.

## M5.1 · Private admission and input ordering

**MP01–04.** See [alpha operation and tests](../private-alpha.md). Hosted connections require the configured origin and protocol 51. A host credential creates a room. A random 128-bit invitation admits guests only to the lobby. The first occupied seat controls starting. A new generation on every start rejects late input. Sequenced controls are consumed in order, one mask per simulation tick, with a 32-entry limit. Blur clears the queue. An overloaded sender is disconnected rather than accumulating stale controls. The acknowledgement reports consumption, not the success of the requested action. A quick rescue press and release in one transport batch must consume exactly one bottle and emit one burst when eligible. Loopback-only legacy test clients retain the previous pedal queue.
