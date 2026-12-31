# Multiplayer, recovery and AI routes

A rider should keep control when someone leaves, see help arrive and recognize a rival passing on a plausible line. These rules describe local play in Downhill Dynasty. The US PS2 reference does not specify the behavior of our WebSocket rooms. The [research notes](../validation/reference.md#ai03) document the limits of the pathing comparison.

## M1 · A departure preserves the race

**MP01–MP03.** The server owns the race. Before starting, the first connected player hosts and vacant places close up. Two to four people can start. During a race, a departure leaves the rider in the simulation with neutral input. Surviving players retain their indices and only the first connected player hosts. Empty rooms close after the last reservation expires. Server restarts still end the session.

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

## M4 · Responsive online riding (MP05)

A rider sees movement while waiting for confirmation. This local design keeps the M1 server authoritative. The browser replays up to 18 simulation steps on a copy and smooths nearby corrections. The 55–140 ms remote buffer absorbs jitter. For a delivery gap over 250 ms, hold the last displayed motion until a fresh packet or the 750 ms authority fallback. A confirmed fall or finish takes priority. Only the server grants points, confirms contact and spends ammunition.

During a running race an opted-in rider may reclaim their neutral slot for 15 seconds using a private single-use token. Keep the tab open. A rematch invalidates old reservations. Never record invitation URLs, seat tokens or host keys. Legacy clients retain the original behavior. A compact client receives periodic complete states and a fresh baseline after congestion. The ordinary rate is 20 updates per second.

Run node tests/multiplayer/motion.js and node tests/multiplayer/network.js. Position encoding tolerance is 0.51 mm. Events and bottle counts must match. Reject active, reused and expired seats. Ordered arrival tests simulate retransmission delay. They cannot establish actual transport loss tolerance. Use F3 to inspect, F4 to switch quality, Shift+F3 to save up to 30 minutes of anonymous samples.

## M4 · Online steering and fall continuity (MP05)

Steer through a packet correction without a one-frame bike roll reversal.
The server owns hits, crashes, recovery and finish. For continuous local
movement below a 10 m discontinuity, limit the change of displayed lateral
velocity to 125 m/s² and lateral position correction to 6 m/s before the
course boundary clamp. Keep forward distance monotonic in this interval.
A real reset, stale stream or resumed session can reposition the bike.
These are local presentation limits, not changes to handling.

Run node tests/multiplayer/wiggle.js. Alternate both directions, include
a stagger at tick 240 and replay jittered compact updates at 60 and 120 Hz
in both slots. Require zero backward steps and residual displacement under
10 m/s including edge clamping. Run node tests/multiplayer/fall-view.js
with CHROME configured. For front and both side impacts require at least
65 crash frames per slot at 60 Hz. Measure each ankle relative to its hip
in tumbling pelvis space. No foot crosses center, no projected knee bends
backward and ankle displacement stays under 0.13 m per frame. Check
ground contact and recovery separately in the M5 visual review. The limb
solver brackets the displayed instant with fixed-tick samples and interpolates ankle offsets between them.

For side swipes only, the shoulder rolls into a slide as angular travel
passes 1 to 2.2 radians. Reject any side-impact sample whose pelvis up
vector has a world vertical component below −0.35. Head-on pitching over
the bars is a separate response. The previous free spin left the two
side fixtures inverted for 39 and 41 of 81 frames.

### MP05 · Bursts during falls and crowded starts

Observed on Frankfurt c2451aa. During a direction change, a predicted rider
push and its correction could reverse the bike lean between consecutive
frames. The local presentation limits the rate of change of lateral
acceleration to 4800 m/s³ and starts unwinding at a shoulder. For the
60 Hz reversal fixture reject consecutive opposing changes each above
1 m/s. A deliberate reversal must still turn the bike. Confirm a gap
through 480 ms never rewinds the local bike, including at a 12 Hz draw rate.

Packet arrival used to restart a 50 ms blend, so two packets arriving
one frame apart could advance the limbs by several ticks. The displayed
fall now tracks the authoritative timer at up to 1.08 seconds per second.
Interpolate between poses in the history and retain the same 13 cm limit
for both steady delivery and alternating one- and five-tick intervals.
Remount and rescue still take effect as soon as the server confirms them.
These are client timing choices. Scoring and collisions remain unchanged.
