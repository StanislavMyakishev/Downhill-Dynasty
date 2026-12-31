# Collision and camera integrity

## C1 · Contact follows the visible route

**CL01, CL02, CL07.** A clear pass must not crash. An approach below the solid face must not pass through it. A jump with enough clearance must pass over it. Compare each side of the later platforms. The first ramp spans the trail and is not an ordinary side approach.

The local rider center has 0.34 m of side clearance. Measure inward speed relative to the moving branch after steering. The local limit is 5.5 m/s minus 1.1 times absolute rider weight shift. At the limit the rider slides. A greater closing speed causes a fall when unprotected. A 0.000000001 m/s allowance absorbs coordinate roundoff. This does not change the intended tuning.

[Platform tests](../../tests/collisions/platforms.js) probe both signs, three weight settings and offsets of −0.01, zero and +0.01 m/s at 540 and 580 m. At 564 m, the extra sweep uses 22, 30 and 36 m/s, three offsets within a step and four approach lines on each side. Compare contact to an independently sampled footprint with a high path as a free-motion estimate. The speeds are test inputs. This is a finite geometry sample, not proof for every mesh or speed.

## C2 · Recovery returns control

**CL03–CL06, CL08.** The bike and rider may separate. A blocked preferred recovery lane must lead to a clear alternative or a wait while all choices are blocked. Check distance to the nearby rider, one recovery event, no immediate repeat crash on a safe line, and a response to the next steering input. A manual reset must not take down a neighbor. Retain the burn, pack and airborne clearance checks.

Use [wall tests](../../wall-test.js), [checkpoint tests](../../checkpoint-test.js) and [joint comparisons](../../repair-review.js). Compare poses at matching simulation times. That comparison measures joint consistency across draw schedules. It cannot establish a hardware frame rate.

## C3 · The player sees where to steer

**VI03, MX01.** Review approach, impact and recovery as a sequence. At recovery, the rider and the intended exit must be visible. Inspect any interval where an obstacle hides the rider or safe line. A visible wall across a deliberately blocked approach is expected. A wall hiding the only usable exit as steering returns fails review.

The chase camera can still be beside a wall after the bike exits. [The camera](../../public/view.js) uses the branch at the lens, keeps 0.45 m of side clearance near the face and releases that adjustment over the next 2 m. These are local presentation choices. They do not change collision geometry. At tick 201 of the slide replay the player must remain visible.

The [browser probe](../../tests/integration/probes.js) projects a rider reference point and a point 3 m ahead, then checks rays against selected rendered terrain and platform meshes. A temporary obstruction must fail the exit check. The probes cannot represent every direction of travel, moving object or body pose. Use the recording to judge the actual route. Run `npm run validate` and the [candidate checklist](../validation/release-checklist.md).

**TR07 · After the timing line.** The rider keeps moving during settlement. Probe the rendered position including coast distance and include the water mesh in the sight line. The beach levels out after 2402 m and extends to 2600 m. The 36 m/s stress test in [checkpoint-test.js](../../checkpoint-test.js) needs dry ground through the final stop. Inspect the complete airborne finish in the release recording. The results camera can look back across the road once control is over.

## C4 · Impact direction, failure and return

**CL01–04, CL08, VI03.** A front barrier below the lip removes forward velocity. A hard side strike ejects away from the face while retaining downhill momentum. A light graze keeps control. These are local arcade responses. Test both sides against the existing C1 threshold, not against total speed. Protected sides and Quick Mount use their existing exceptions.

On an ordinary hard hit, immediately stop active rider motion and stagger. Show WALL WIPEOUT ahead of a stale dodge or stagger, clear the chain, apply one penalty, separate rider and bike and allow no pedaling through the wall. Use closing speed for side severity, longitudinal speed for front severity and pre-contact pitch and vertical impact for landing response. The front rebound resolves a finite rider and bike extent on the approach side. Ground bounces dissipate rotation and blend to a side rest. The camera tracks the detached rider until recovery. Verify a steerable exit, one recovery and no instant second hit.

The [matrix](../../tests/integration/falls.js) covers five speeds, three within-step phases, two sides and five outcomes. Replay twice. The [browser reel](../../tests/integration/m5.js) checks the real HUD text, controlled hard and light impacts, failed landing and both flight boundaries. Inspect motion separately. The [fit probe](../../tests/integration/probes.js) samples the actual skin and baked bike in leaning bike space at 16 crank phases, three lateral velocities and six states. Require positive clearance between the saddle maximum and rider minimum above 0.6 m within 45 mm of centre and 140–240 mm aft. This conservative central envelope is not a full mesh intersection test.
