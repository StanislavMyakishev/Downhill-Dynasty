# Downhill Domination and Downhill Dynasty

**Milestone 3 update.** Findings below preserve the original baseline. Use the [current economy rules](../principles/economy.md) and [coverage](coverage.md) for active expectations. IN05 now exercises two sprint inputs. TR01–03 and TR06 use linear repeats, separate pose and rotation factors and gated Signature. TR07 covers deferred settlement. CB05 and PK02 distinguish protected recovery from loss. PK01 ends with stamina. MP04 shares stock between assistance and attacks. The [implementation brief](https://chatgpt.com/space/page_756006c84cb881919fcc58af4a5120b4) maps E01–20 to the existing case families.


Start with [the coverage table](coverage.md). Each numbered record below states what to try and what the evidence can support. Directions and distances refer to Downhill Dynasty unless the text specifies the reference.

## Source key and confidence

- M refers to the [PS2 instruction booklet](https://www.gamesdatabase.org/Media/SYSTEM/Sony_Playstation_2/Manual/formated/Downhill_Domination_-_2003_-_Codemasters.pdf#page=6). Search by the subject in the case. Controls and views appear near the beginning, followed by instruments, event rules and the shop. Printed pages 28–32 cover tricks, combat and difficult routes. The editor appears on page 36. These are documented rules. We did not independently verify every rule against a running US disc. The mirror’s file name alone does not establish region.
- T refers to the technical reports linked below. The [build guide](https://github.com/skuza-oss/downhill-revived/blob/main/docs/BUILDING.md) identifies SCUS-97177. The community project also changes behavior for other platforms. Its additions are separate from retail evidence.
- L identifies local rules or product expectations. Inspect the linked file from the coverage table and the named test. Unless otherwise specified, physics steps use race() and tick() with a 1/60 s step. Checks of a local value guard against regressions. They do not measure an original PS2 constant.

## Technical findings

**Collision.** The [race profile, lines 156–184](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/docs/findings/162-native-vu1-gs-phase0.md#L156-L184) identifies a spatial query, bounding volume hierarchy traversal against boxes or rays, and swept sphere contact with triangles. It also distinguishes rider contacts from course queries. A sweep tests motion between positions. This makes fast diagonal passes and thin corners valuable probes. The report does not establish impact thresholds. The [filter fragment](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/00124960.c) alone cannot explain crashes.

Downhill Dynasty uses longitudinal distance, lateral displacement, sampled heights and platform bounds in sim.ts. Test front and side impacts independently. The local 34 cm clearance and balanced 5.5 m/s inward speed threshold come from the project README. Check lean, riding surface and available recovery space before attributing a fall to the speed threshold. A local pass at 2 and 8 m/s brackets two outcomes without locating an exact transition.

**Graphics.** The [surface study](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/docs/findings/045-native-resolution-scale.md#L27-L40) reports 512 × 224 fields and 64 × 64 shadow and blur surfaces. The [GPU survey](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/docs/findings/162-native-vu1-gs-phase0.md#L85-L90) describes frequent fog, indexed textures and selective mipmapping. Compare depth cues, rider separation and landing visibility. The local 512 × 448 progressive scene, display filter, terrain coloring and lettering are artistic decisions. Never compare unrelated scenes pixel for pixel.

**Tricks.** The [trick display routine](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/001A1E88.c) formats entries using a style flag and a supplied total. It cannot prove how points accrue. Consult the [match report](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/progress/report.json) per function before relying on any inferred implementation. No numerical PS2 test limit here depends on a decompiled function.

The booklet’s pose catalog overlaps with the seven named regular local moves. Other documented moves include One Hander, Saran Wrap, Bar Kneel, Can-Can, Switchblade, Indian Air, McMetz, Candybar, Nac-Nac, Scissors, Heel Clicker, Spread Eagle, No Footer, Look Down, Toboggan, Cordova, Whipped Cat-Nac, Air Walk, Hart Attack, Barney and Lazy Boy. Treat additional poses as content scope. The significant mechanical questions are entry, variation, duration, repetition, eligibility and completion before touchdown.

**Rewards.** The original distinguishes sprint reserve, readiness for signature moves, combat level and spendable progression rewards. Downhill Dynasty banks landing points, converts each 750 energy into an upgrade and boost, and retains excess. A failed combination can therefore affect the next attack. Investigate these differences together before changing any one tuning value.

## Baseline procedures and findings for us1

These observations describe the original run. For current evidence use the [coverage table](coverage.md) with its named run and read the [principles](../principles/gameplay.md).

### IN01

**Shared keys · Fixed**  
L Controls · `public/game.js` · `node input-test.js`

Hold W and Up. Release one, then the other. Reverse the order and repeat for steering and braking. Blur while holding both.

**Expected or comparison target** — Keep the action until both keys are up. Clear all on blur.

**Finding** — Fixed lost held input in all eight orders.

### IN02

**Pedal and brake · Passed**  
M Bike Controls · `public/game.js` · `node validation-test.js`

At 110 m and 16 m/s run 30 steps each with pedal, coast and brake. Repeat with left and right.

**Expected or comparison target** — Pedaling beats coasting, which beats braking. Steering separates paths.

**Finding** — Local response order verified. PS2 magnitudes unknown.

### IN03

**Stick response · Review**  
M Bike Controls · `public/game.js`

From a straight section sweep the controller stick past ±0.2 horizontally and ±0.35 vertically. Repeat with D-pad poses.

**Expected or comparison target** — Check for neutral drift and reliable reversal. Compare small and full steering.

**Finding** — Local steering is digital beyond the dead zone. Physical pad untested.

### IN04

**Power slide · Gap**  
M Bike Controls · `public/game.js`

Enter a bend with steady speed. Compare ordinary steering, rapid double direction and stick click.

**Expected or comparison target** — Reference offers a dedicated slide. Measure turn radius and speed before defining equivalence.

**Finding** — Brake changes steering but no dedicated slide input.

### IN05

**Sprint economy · Gap**  
M Energy Meter · `public/game.js`

Compare single and double pedal presses, deplete reserve, wait, land a trick and collect energy.

**Expected or comparison target** — Reference sprint spends reserve. Waiting and tricks restore it.

**Finding** — Local energy converts to upgrades and a boost. No equivalent sprint cycle.

### RD01

**Jump preload · Passed**  
M Bike Controls · `sim.ts` · `node physics-test.js`

Cross 50 m at speeds 12 and 22 with no charge. Repeat at 22 releasing full preload.

**Expected or comparison target** — Faster run clears higher. Charged jump exceeds uncharged. Excessive lean can cause a fall.

**Finding** — Local peak ordering and lean failure verified.

### RD02

**Banked turns · Gap**  
M Berm Boost · `sim.ts`

Take low and high lines on the same bend with identical approach speed. Record exit speed and feedback.

**Expected or comparison target** — Reference rewards a successful high bank with feedback. Separate slope and drafting effects.

**Finding** — Local fork speed advantage is independent of bank technique.

### RD03

**Trail boundaries · Passed**  
M Technical Downhill · `sim.ts` · `node regression.js`

Run the long descent coasting, pedaling, holding either steering direction and correcting toward center.

**Expected or comparison target** — Stay inside the trail bounds and complete the course. Inspect each unexpected fall.

**Finding** — Local shoulder slows and redirects. Reference describes replacement after leaving course.

### RD04

**Split routes · Passed**  
M Technical Downhill · `sim.ts` · `node physics-test.js`

Start at 430 m and follow each signed branch center through 655 m at speed 22.

**Expected or comparison target** — Both routes remain rideable without forced crashes.

**Finding** — Both local branches passed. PS2 shortcut times unknown.

### RD05

**Draft · Passed**  
L tick · `sim.ts` · `node validation-test.js`

Hold the lead rider 5 m ahead. Move from alignment to 2 m lateral separation, then past 9 m ahead.

**Expected or comparison target** — Only the aligned follower inside range gets the local speed advantage.

**Finding** — Aligned 5 m gap produced a speed gain. Offset and 10 m controls matched.

### RD06

**Flight transition · Passed**  
L tick · `sim.ts` · `node validation-test.js`

Ride the long course into flight and back to dirt. Try a trick and attack at each transition.

**Expected or comparison target** — Check for stuck pose, height discontinuity, duplicated rewards and loss of control.

**Finding** — Isolated transition passed with alternating attack and pose inputs. One entry and exit event. Full course runs covered normal riding.

### CL01

**Platform side · Passed**  
T 162 line 180 · `sim.ts` · `node validation-test.js`

At 580 m pass clear on both sides. From 5.35 m off branch center move inward at 2 or 8 m/s.

**Expected or comparison target** — Clear pass stays free. Shallow approach slides. Hard contact falls and recovers off deck within 85 steps.

**Finding** — All six local outcomes passed. No PS2 threshold inferred.

### CL02

**Front wall · Passed**  
T 162 line 180 · `sim.ts` · `node wall-test.js`

Start immediately before 564 m at lateral positions 3 and 10 with 0.3 m clearance.

**Expected or comparison target** — Only the blocked line crashes. Both detached parts stay on approach side during recovery.

**Finding** — Local face and debris checks passed.

### CL03

**Recovery occupancy · Passed**  
L wreck · `sim.ts` · `node wall-test.js`

Crash at 563.95 m and park a second rider in the recovery lane. Advance recovery.

**Expected or comparison target** — Respawn off deck and more than 2.5 m from the occupant.

**Finding** — Local occupied lane passed.

### CL04

**Chain contact · Passed**  
T 162 lines 156–158 · `sim.ts` · `node checkpoint-test.js`

Place ten riders at 0.8 m intervals. Trigger the central attack then mirror the lineup.

**Expected or comparison target** — Same affected rider IDs on both orientations. Check low and high closing speeds separately.

**Finding** — Mirrored contact and debris assertions passed.

### CL05

**Voluntary reset · Passed**  
L wreck · `sim.ts` · `node physics-test.js`

Reset inside a tight four-person group. Advance 22 steps.

**Expected or comparison target** — Only the resetting player falls. Detached objects do not knock down neighbors.

**Finding** — Passed local isolation.

### CL06

**Lava and airtime · Passed**  
L lavaEdge · `sim.ts` · `node checkpoint-test.js`

Compare shoulder contact in the cave with a jump over the hot edge.

**Expected or comparison target** — Ground contact burns. Adequate clearance avoids the burn.

**Finding** — Local hazard assertions passed.

### CL07

**High speed tunneling · Review**  
T 162 line 180 · `sim.ts`

Sweep diagonally across a platform corner at maximum boosted speed. Offset start by half a tick. Mirror the path.

**Expected or comparison target** — Check first contact against visible geometry and verify no pass through a solid face.

**Finding** — Needs continuous geometry comparison. A sampled edge is not a full swept mesh.

### CL08

**Joint continuity · Passed**  
T 162 line 183 · `sim.ts` · `npm run test:repairs`

Sample side, kick and crash at matched times with 20, 30, 60, 120 Hz and irregular rendering.

**Expected or comparison target** — Joint positions remain consistent across draw schedules.

**Finding** — Maximum recorded joint delta zero for sampled schedules.

### TR01

**Current scoring rule.** See [S2](../principles/economy.md). At 60 Hz, cycle 4/5/6 for 48 ticks, then release. One-tick switches previously paid 128,184. Holds shorter than six ticks now pay zero. Repeating six-tick holds pays 1,900 once on landing. A clean four-pose series of 12 ticks each still pays 2,185. The historical comparison below predates this local change.

**Current animation checks for TR01, TR02 and TR06.** Follow [R4](../principles/physics.md#r4--trick-motion-follows-input-smoothly) for the skeleton measurements and rotation checks. The references and original findings below describe the input and scoring comparison. The new transition timing is local.

**Pose entry and repeats · Passed**  
M Tricks · `sim.ts` · `node validation-test.js`

At 5 m airborne with upward speed 5, tap each available pose three times with neutral gaps. Release and land.

**Expected or comparison target** — Local base awards scale by 1, 0.75 and 0.5625 with rounding. Bank once.

**Finding** — Eight poses passed. Manual documents 25% decay. Its rounding and reset scope remain unverified.

### TR02

**Chaining and failure · Passed**  
M Tricks · `sim.ts` · `node physics-test.js`

Start airborne at 110 m. Switch four poses every 12 steps, then release or hold the last one.

**Expected or comparison target** — Clean landing banks the combination. Held pose causes a fall and clears pending points.

**Finding** — Both paths passed.

### TR03

**Signature eligibility · Gap**  
M Signature Tricks · `sim.ts`

Start with an empty meter. Compare an advanced fourth pose before and after earning charge.

**Expected or comparison target** — Reference requires meter readiness for the rider-specific 1000 point move.

**Finding** — Local Signature scores immediately at zero energy. Meter design missing.

### TR04

**Superstyle · Gap**  
M Superstyling a Trick · `sim.ts`

Start a basic pose, then add a style input while still holding it. Compare against starting with modifier held.

**Expected or comparison target** — Reference supports styling after entry. Review animation and whether the award is replaced or added.

**Finding** — Shift selects another local pose. Scoring equivalence unknown.

### TR05

**Wheel balance · Gap**  
M Other Tricks · `sim.ts`

On level terrain double tap forward and backward separately. Hold and release.

**Expected or comparison target** — Reference allows front and rear wheel balance actions.

**Finding** — No distinct manual or stoppie state found.

### TR06

**Flips and spins · Passed**  
M Other Tricks · `sim.ts` · `node validation-test.js`

Compare E, K+E and A/D+E at identical jumps. Vary remaining airtime around 0.72 s.

**Expected or comparison target** — Check orientation, spin direction and whether unfinished rotations fail. Compare quick launch inputs separately.

**Finding** — Both spins and flips banked 400 from 8 m and failed from 0.1 m with initial vertical speed −2. Exact timing boundary unknown.

### TR07

**Airborne finish · Passed**  
L tick · `sim.ts` · `node checkpoint-test.js`

Cross each finish at height 2.6 with 400 pending and either short or long rotation remaining.

**Expected or comparison target** — Time locks at crossing. Award 400 only on a successful landing. Finish results wait for settlement.

**Finding** — All four outcomes passed.

### TR08

**Landing quality · Review**  
M landing advice · `sim.ts`

Repeat the same launch at a range of forward and backward leans. Record speed immediately before and after contact.

**Expected or comparison target** — Aligned landing should retain more speed than a rough one. Control for grade and airtime.

**Finding** — Local impact and angle affect loss. Quantitative reference unknown.

### CB01

**Melee progression · Passed**  
M Combat · `sim.ts` · `node physics-test.js`

Place a target to either side. Strike at ranks 1–4 and wait for contact.

**Expected or comparison target** — Punch, kick, hip and stick have distinct responses. Check the local rank gained after a hit.

**Finding** — Both directions and local rank changes passed.

### CB02

**Kick reach · Passed**  
L kickPose · `sim.ts` · `node physics-test.js`

Vary cadence, side, vertical separation and range. Include a target across the deck edge and one resetting.

**Expected or comparison target** — A valid near kick connects. Separated or protected riders avoid phantom hits.

**Finding** — Local reach matrix passed.

### CB03

**Bottle evasion · Passed**  
M Combat · `sim.ts` · `node physics-test.js`

Set tier five and a target ahead. Move the target laterally during the warning.

**Expected or comparison target** — A projectile is scheduled. A successful dodge denies hit points.

**Finding** — Dodge passed. PS2 warning duration unknown.

### CB04

**Weapon display · Fixed**  
M Combat Mode · `public/instruments.js` · `node validation-test.js`

At tier five compare zero and two bottles. Read instrument text and trigger an attack.

**Expected or comparison target** — Display the usable weapon. Empty inventory falls back to stick. Loaded inventory shows count.

**Finding** — Fixed the empty display. Draw calls and selected attack now agree.

### CB05

**Crash downgrade · Review**  
M Combat Upgrades · `sim.ts` · `node validation-test.js`

Crash at each combat level. Compare ordinary bail, protected bail and manual reset.

**Expected or comparison target** — Reference loses one rank on crash. Check minimum rank and visible feedback independently.

**Finding** — Ordinary and protected bails checked at all five ranks. Ordinary loses one down to floor one. Protected keeps rank. Reset feedback still needs inspection.

### CB06

**Ally damage · Passed**  
L tick · `sim.ts` · `node physics-test.js`

Attack simultaneously in competitive and cooperative modes. Compare both riders after 15 steps.

**Expected or comparison target** — Only competitive human riders stagger each other.

**Finding** — Both local modes passed.

### AI01

**Attack fairness · Passed**  
L tick · `sim.ts` · `node regression.js`

Ride the full route with fixed input policies. Track warnings, grazes and immunity.

**Expected or comparison target** — Where grazes occur, require a prior warning of at least 0.85 s and 5 s spacing.

**Finding** — Local assertions passed. Conditional checks do not prove every event occurred.

### AI02

**Field completion · Passed**  
L race · `sim.ts` · `node test.js`

Center the human rider through both distances. Allow the full AI field to run.

**Expected or comparison target** — Every rider records a finish before the loop budget.

**Finding** — Both distances passed. No PS2 difficulty calibration.

### AI03

**Overtaking and pathing · Review**  
T 162 line 182 · `sim.ts`

Follow adjacent bots through both forks. Block one line and compare overtakes and contact frequency across runs.

**Expected or comparison target** — Report stalled riders, repeated impacts or implausible lane changes.

**Finding** — Local bots use lateral oscillation and alternating branches. No verified retail passing model.

**Current check** — [M3](../principles/multiplayer.md#m3--opponents-make-progress-on-both-branches) compares blocked and open passes, repeated falls and route completion. Use `npm run validate -- --release` for both recordings.

### PK01

**Pickup cycle · Passed**  
M Pickups · `sim.ts` · `node validation-test.js`

Cross the first five pickup locations in isolation, alternating lateral positions +2 and −2.

**Expected or comparison target** — Observe weapon increase, one second boost, 1000 points, protection and extra ammo in order.

**Finding** — All local effects triggered. Reference extra points also affect energy and combat.

### PK02

**Quick Mount · Review**  
M Quick Mount · `sim.ts` · `node validation-test.js`

Acquire protection before a failed landing, a wall and a reset. Record downtime and meter changes.

**Expected or comparison target** — Reference remount shortens crash recovery. Establish applicable crash types separately.

**Finding** — Save prevented a pose bail at all five ranks. Wall and reset consumption still need separate review.

### PK03

**Pickup editor · Gap**  
M Using the Pickup Editor · `sim.ts`

Place, change, remove and reload a pickup layout. Compare with standard placement.

**Expected or comparison target** — Reference supports optional custom layouts and storage.

**Finding** — Local locations are procedural.

### RC01

**Clock and results · Passed**  
M Timer · `sim.ts` · `node regression.js`

Finish ahead of another rider. Advance three seconds then continue after race completion.

**Expected or comparison target** — First clock stays fixed as others run. Completed state stops advancing.

**Finding** — Local timing and frozen state passed.

### RC02

**Black Diamond · Gap**  
M Black Diamond Trails · `sim.ts`

Compare marked difficult route with bypass and inspect entry, exit and point change.

**Expected or comparison target** — Reference marks difficult sections and pays route bonuses.

**Finding** — Local 435 m gate awards distance crossing. No equivalent trail classification found.

### RC03

**Cooperative finish window · Passed**  
L tick · `sim.ts` · `node test.js`

Separate human finish times by 20 and 20.02 seconds.

**Expected or comparison target** — Team bonus applies only to first pair.

**Finding** — Both local boundaries passed.

### RC04

**Race formats · Gap**  
M Single Player · `sim.ts`

Trace menu access and victory condition for freeride, technical downhill, mountain cross and freestyle.

**Expected or comparison target** — Distinguish time, place and objective completion by format.

**Finding** — Local short and long descents share one track system.

### RC05

**Time trial and training · Gap**  
M Time Trials · `sim.ts`

Select solo instruction or race against personal and developer records. Repeat after improvement.

**Expected or comparison target** — Separate lesson completion and stored targets from normal racing.

**Finding** — No dedicated training or record trial found.

### RC06

**Arena and slalom · Gap**  
M Multiplayer · `sim.ts`

Look for arena combat, scored jump attempts, flagged slalom and opponent-free races.

**Expected or comparison target** — Each requires separate scoring or gate rules.

**Finding** — Online race and coop do not supply these formats.

### PR01

**Campaign · Gap**  
M Career · `public/index.html`

Finish at different positions in specialized and combined careers. Check credits, qualification and relaunch.

**Expected or comparison target** — Reference progression depends on event and place, with a 24-event combined path.

**Finding** — No local campaign state.

### PR02

**Shop and riders · Gap**  
M Bike Upgrades · `public/index.html`

Compare affordable and unaffordable purchases, trade-in, bike restrictions and rider unlocks.

**Expected or comparison target** — Cash, equipment, handling and eligibility should remain consistent after reload.

**Finding** — No persistent local equipment or rider economy.

### PR03

**Arcade and tournament · Gap**  
M Arcade · `public/index.html`

Inspect series standings, rank, prize carryover and saved custom series.

**Expected or comparison target** — Original supports a 13-event arcade path and unlockable custom competition.

**Finding** — Rematches start a fresh local race.

### VI01

**Field and shadow treatment · Review**  
T 045 lines 27–40 · `public/art.js`

At gate and takeoff compare filtered and raw enlargement. Inspect tire contact and shadow displacement.

**Expected or comparison target** — Readability and contact cues survive scaling. Keep stylistic differences separate.

**Finding** — Gate and moving rider captures available. Filter toggle needs live comparison.

### VI02

**Course visibility · Passed**  
T 162 lines 85–90 · `public/view.js` · `node sectors.js`

Draw nine fixed scenes on the long course. Inspect the 544 m forks and 1250 m cave.

**Expected or comparison target** — Renderer reports no errors. Rider and immediate paths remain visible in inspected views.

**Finding** — Nine captures produced. Fork paths and cave ramp visible in the two reviewed stills.

### VI03

**Camera tracking · Review**  
M Views · `public/view.js`

Follow both sides of the platform continuously through contact and recovery. Repeat near cave walls.

**Expected or comparison target** — Record frames where terrain obscures the rider or landing zone and time until clearance.

**Finding** — Still frames cannot establish continuous clearance.

### VI04

**View options · Gap**  
M Views · `public/view.js`

Cycle camera, rear look and two-player screen orientation during a race.

**Expected or comparison target** — Reference offers view switching and local split orientation.

**Finding** — No matching camera switch or shared display mode found.

### VI05

**Live frame pacing · Review**  
L draw · `public/view.js`

On target hardware compare a 60 s full-field run with and without the display filter. Record frame intervals and long stalls.

**Expected or comparison target** — Report median and tail latency alongside hardware and resolution. Inspect dropped inputs.

**Finding** — Software browser timings excluded from hardware claims.

### UI01

**Start and instruments · Passed**  
M Race Screen · `public/game.js` · `node visuals.js`

Start Solo from the menu, pedal beyond countdown and capture live play.

**Expected or comparison target** — Course, position, clock, weapon and speed must be legible during riding.

**Finding** — Live 800 by 600 image shows timer, speed, rank, weapon and subtitles.

### UI02

**Pause and settings · Gap**  
M Pause Menu · `public/game.js`

During solo play inspect pause, objective review, move history, control setup and resume.

**Expected or comparison target** — Reference offers pause options and trick history.

**Finding** — Local Escape leaves. No equivalent pause workflow found.

### AU01

**Mix and persistence · Passed**  
L sound · `public/sound.js` · `npm run test:audio`

Start playback, exercise commentary priority, ducking, mute, saved volumes and line coverage.

**Expected or comparison target** — Levels recover after speech. Mute and saved volume remain consistent.

**Finding** — Audio suite passed including 104 local voice lines. Human intelligibility ungraded.

### AU02

**Fallback and recovery · Passed**  
L commentary · `public/sound.js` · `npm run test:repairs`

Trigger wall collision and reset under live, muted and classic settings. Request unknown cue then pedal.

**Expected or comparison target** — Recovery happens, position advances and no browser errors occur.

**Finding** — Six recovery scenarios passed.

### MP01

**Race agreement · Passed**  
L server · `server.js` · `node completion-test.js`

Run four clients with staggered controls in race and coop at both lengths.

**Expected or comparison target** — Clients agree on impact records, finishes and scores, then start a rematch and handle departure.

**Finding** — All four combinations passed score, time, event, rematch and departure assertions.

### MP02

**Room startup · Passed**  
L server · `server.js` · `node rooms.js`

Open a host and three invited browser tabs. Start as host and pedal.

**Expected or comparison target** — All four clients leave the lobby and render a race.

**Finding** — All four tabs left the lobby. Host view captured.

### MP03

**Host succession · Review**  
L server · `server.js`

Disconnect the host before start and again midrace. Attempt rematch as the next connected player.

**Expected or comparison target** — One new host can start. No ghost input from the departed rider.

**Finding** — Host selection is dynamic. Midrace handover not independently verified.

**Current check** — [M1](../principles/multiplayer.md#m1--a-departure-preserves-the-race) compares simultaneous state on both surviving clients, tests rejection with held keys and verifies the new host can start a neutral rematch.

### MP04

**Team boost · Review**  
L tick · `sim.ts` · `node validation-test.js`

Use Q with one bottle while a teammate is down. Hold, release and retry at zero.

**Expected or comparison target** — Spend once, boost humans, shorten recovery and reject an empty retry.

**Finding** — One bottle boosted both simulated riders. Holding or retrying at zero produced no second burst. Downed recovery and remote presentation remain open.

**Current check** — [M2](../principles/multiplayer.md#m2--team-help-reaches-the-downed-rider) compares both sender orders, a race control, two live receivers of server state and the browser notice.


### AI04

**Protection through recovery**

Trigger stagger and knockdown. Probe actual target selection 269, 299, 300 and 301 ticks after impact. Eligible at tick 300 when other conditions allow it. Lava can burn after ordinary recovery protection expires.


### MX01

**Dodge beside a platform**

Use a controlled opponent near 529 m. Branch into clear, slide, wall, direct hit, late turn and jump. Compare a no-throw run. Launch, warning, contact, reward, recovery and return of control must agree with the branch.


### QA01

**Proof of detection**

Run isolated changes to steering, landing, contact, attacks, visibility and result freshness. Require each deliberate fault to trip the intended assertion.

### IN06

**PC and legacy bindings** · [Milestone 4](../principles/controls.md)

Change pedal, reject a duplicate, switch presets and reload. Test both attack sides against two targets, four jump chords in both orders, held reset and all poses. Preserve preset bindings separately. Reset at 500 ms. Attack without steering. Resolve rotation independently of steering.

### IN07

**Pause and quick reference** · [Milestone 4](../principles/controls.md)

Open the controls with F1. Pause a solo run while pedaling. Check the clock, resume and restart. In a room pause while holding W. Freeze solo only. Cancel charged jump and held keys. In a room the clock advances with neutral controls and restart hidden.

### IN08

**First solo tutorial** · [Milestone 4](../principles/training.md)

Check a countdown tap and release, successful actions, remapped keys, incoming danger, skip, reload and restart. One relevant prompt appears until the action is learned. No coaching in multiplayer or training.

### TR10

**Training and catalogue** · [Milestone 4](../principles/training.md)

Practice all 12 moves, replay stored inputs, mistime release and disable meter assistance. A fresh attempt lands each target. Replay matches the final state exactly. Late release loses the chain and empty charge prevents Signature.

### MP05

[Responsive riding](../principles/multiplayer.md) is a local design. Verify movement before acknowledgement, matching server rewards and private seat recovery. The legacy build has neither a snapshot decoder nor a seat reservation.
