# Riding physics

The [simulation](../../sim.ts) advances at 60 steps per second. The browser maps devices to an input mask in [game.js](../../public/game.js). These checks constrain how inputs affect the bike, without claiming physical equivalence to a retail PS2 bike.

## R1 · Intent survives input changes

**IN01–IN03.** Hold W and Up. Releasing either leaves pedaling active. Releasing both or moving focus away clears it. Apply the same rule to the other paired directions. Reversing left and right must reverse the measured response.

The local controller mapping uses digital steering outside ±0.20 and lean outside ±0.35. Test each side below, at and above the threshold with a 0.001 offset. Equality is neutral. [Browser checks](../../tests/integration/browser.js) supply synthetic samples to the actual input mapper. Verify drift and feel separately on a physical controller before making hardware claims.

## R2 · Speed changes have a cause

**IN02, RD03–RD05.** From 110 m at 16 m/s, with no draft, boost or shoulder penalty, compare 30 steps. Pedaling must leave the rider faster than coasting, and coasting faster than braking. Inspect speed before contact. Reuse the same input while varying only the grade or the shoulder. The shoulder should redirect and slow an outward rider. A rider alongside another should not receive the same advantage as an aligned follower.

Test the fork in both directions and finish both courses. Inspect slope, branch motion, lateral position, draft and boost when diagnosing a discrepancy. Keep the local fork advantage separate from a proposed technique for banked turns.

## R3 · Jump commitment and landing quality

**RD01, TR07, TR08.** At the 50 m lip, uncharged 22 m/s should reach a higher apex than 12 m/s. Preloading at 22 m/s should increase the apex again. Require takeoff, nonzero airtime and either touchdown or a documented failure. Excessive forward lean in the charged fixture must cause a bail.

Compare equal approach speed, grade and vertical speed at the last airborne step. At the 110 m fixture the aligned rider must retain more speed than either rough landing. A clean landing banks the pending score once. A failed trick clears it. A finish in the air locks the time without awarding unearned points.

**Evidence.** [Riding tests](../../tests/physics/riding.js) record speed and peak height. [Fault checks](../../tests/faults.js) reverse steering and remove the angle penalty in private modules. Both changes must fail. Run `npm run validate`. Review the lip, fork and recovery clips at release.

## R4 · Trick motion follows input smoothly

**TR01, TR02, TR06.** The player can enter, interrupt and release each of eight poses without snapping the rider between shapes. The simulation acts on the current button immediately. Its last 12 pose samples drive a 200 ms visual transition at 60 Hz. The renderer blends body position, bike roll and limb targets before solving the joints. A short hold may only partially extend a pose. Network clients blend consecutive visual samples. Crashes hand control to the wreck animation.

These are local presentation choices. A flip or spin completes its full signed revolution over the existing 0.72 seconds with eased ends. Never change trick value, eligibility, airtime or the release deadline to adjust the visual timing.

The [browser test](../../tests/integration/tricks.js) measures the head, hands, elbows, knees and feet relative to the rider root. Enter at 110 m, 16 m/s, 5 m high and 6 m/s upward with a full meter. Hold the source for 14 ticks and measure each of 12 ticks after switching. Require less than 0.15 m on the first step and 0.55 m on any step. Each pose must move at least one measured point over 0.45 m from neutral. Compare the same interrupted chain at 20, 30 and 60 draws per second. Inspect both directions of both rotation axes and the release recording.

### One Legger and Cliff Hanger

**TR01–02.** In the first recording the rider holds One Legger on frames 4–10, then switches to Cliff Hanger on frame 11. The extended leg must be able to return to its pedal or tuck inward as both feet move up to the bars. Both knees must keep bending forward on their own sides. The previous fixed knee targets crossed the legs during a smooth transition, which a motion speed check alone could not detect.

Measure hip, knee and ankle coordinates relative to the leaning bike. Across 16 crank angles and all 12 steps of every directed change between riding, One Legger and Cliff Hanger, require each knee centre more than 6 cm and ankle centre more than 8 cm from the midline on its own side. Each knee must project forward of the midpoint between hip and ankle. At full extension check the free ankle reaches over 70 cm laterally while the planted foot tracks its pedal. After release check both ankles return to within 1 cm of their normal riding targets. At full Cliff Hanger require both ankles to reach the bar stance within 1 cm. These are local animation tolerances. The separate Double Can Can deliberately puts both feet on one side.

### Remaining tricks

**TR01–02.** Review [the studio comparisons](../../../Review/validation/trick-audit/all.mp4) alongside the release camera. For each of 72 directed pose changes, check separation of knee centres above 11 cm on every step. Double Can Can intentionally moves both feet to the same side. Check the higher foot leads the sweep and the ankles finish at least 20 cm apart vertically. Bar Hop lifts the hips and turns both toes up above the grips. Superman and Signature extend the shoes down past the ankles. Signature keeps the right hand on the bar. No Hander releases both hands and raises the torso. Tabletop rolls about a point 84 cm above the wheel contact patch. Test its pivot separately from the rider's steering lean.

Viewed from the side, the front wheel must drop first in Front Flip and rise first in Backflip. The timer counts down, so rotation about X uses the opposite sign from the remaining fraction. Verify both 360 directions independently. These are local presentation decisions. Fixed-angle previews isolate the rider and use the pose blend in both directions. They do not replace release footage or check every mesh for contact.

## Reversible flight assembly

**RD06.** The 2400 m course uses the same rider, frame and wheels through flight. From 2120 to 2152 m the hubs spread and pivot into the ducts, the rider folds into the cockpit and the canopy closes last. Reverse the sequence from 2278 to 2310 m. Drive the pose from course distance so a late snapshot needs no previous animation state. Check both directions from the chase camera and inspect saddle clearance at rest, while pedaling, charging and landing. These are local presentation rules.

## R4 · One Summit profile for both events

RD03 and release gate C01. The rider picks the short or full descent and sees
the same terrain up to the short line. The M6 roadmap defines O01 as one
course with two events. The local Summit definition in sim.ts owns the fork,
platforms, sectors and timing lines. Preserve numeric end values at the room
boundary for existing clients. Omission selects 750 m. Reject unsupported
values including numeric strings. The full event ends at 2400 m.

Run node tests/course.js. Both branch centers must be finite every 0.125 m,
with zero displacement at 475 and 655 m and 10 m at 565 m. A collapsed
fork, duplicate timing line, finish before merge or invalid platform must fail.
All ten riders must finish at the selected line within 12000 steps with
continuous pedaling. This deterministic fixture does not establish C03 seed coverage.
