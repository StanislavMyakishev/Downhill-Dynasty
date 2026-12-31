# Gameplay principles

A rider should be able to predict how the bike will respond, see the way forward after a crash and react to an attack. These are the three promises behind the first milestone.

| Rule | Player outcome | Where to check |
|---|---|---|
| [Tutorial and training](training.md) | Learn one action at a time and replay the same practice jump. | IN08 and TR10 |
| [PC controls](controls.md) | Configure actions, attack independently of steering and open the menu safely. | IN01, IN05–07 and online room checks |
| [R1–R3 · Riding](physics.md) | Input changes motion consistently. A good landing conserves speed. | Input, speed, jump and landing tests |
| [C1–C3 · Contact and visibility](collisions-camera.md) | Contact matches the obstacle. Recovery puts the rider in a usable lane with a clear view. | Contact sweeps, occupancy and camera replays |
| [A1–A3 · Combat](combat-ai.md) | A targeted rider can react, evade and recover without an early second hit. | Opponent decision, HUD, scoring and guard checks |
| [M1–M3 · Multiplayer and AI](multiplayer.md) | A departure preserves control, co-op help reaches the rider and the field can pass on both routes. | Matched network snapshots, recovery timing and blocked passes |
| [S1–S3 · Economy](economy.md) | Sprint, Signature and combat remain independent. Assistance and attacks share bottles. | Meter boundaries, scored landings, network and HUD checks |

## How to change a rule

1. Give the rule an ID and a short player goal. Record when it applies and any exceptions. Link its implementation, case IDs and test command.
2. Identify the source. Use the [research notes](../validation/reference.md) for documented PS2 behavior. Mark an observation, an inference and a local tuning choice separately. Our reference is SCUS-97177. An uncertain retail number cannot become a pass threshold.
3. State the measure, units and tolerance. Record an ordinary example, a boundary, a negative example and what nearby behaviors must remain unchanged.
4. Save the original failing inputs or define a deliberate fault in a private test copy. Verify that the check can fail for the intended reason and passes on the repaired build.
5. For a deliberate design change, record the reason, player impact, previous rule and replacement rule in the appropriate guide. Keep the prior run intact.

## X1 · Shared encounter

[MX01](../validation/reference.md#mx01) links all three guides. The [fixture](../../tests/integration/approach.js) puts a rider on the lower approach at 540 m with a rank-five opponent behind. The opponent crosses its natural decision point near 529 m. It uses the real targeting logic. The jump variant begins 4 m farther down the course to change the grade beneath the landing.

| Branch | Required observations |
|---|---|
| Control and clear | Identical steering. Only the armed opponent launches. A successful dodge leaves the path unchanged. |
| Slide | Evade the projectile, brush the platform and stay upright. |
| Hard | Evade, strike the wall, recover exactly once and resume forward travel. |
| Hit and late turn | An exposed rider staggers. A fast late turn leads to a knockdown and recovery. Each hit pays the shooter once. |
| Jump | Clear the locked throw vertically and deny the hit reward. |

The tests replay every branch twice. Compare event order and game state at identical simulation steps. The saved trace columns are tick, input mask, distance, lateral position, speed, height, crash timer, guard and active shot count. The fixture controls the approach and equipment. It does not measure the frequency of this situation in live races.

## Evidence and scope

The [case catalog](../validation/cases.json) maps behaviors to named checks. Use [the coverage table](../validation/coverage.md) to find what the current run proves. A simulated controller does not establish hardware feel. A generated screenshot alone cannot certify continuous visibility. Missing features remain separate design decisions in the [backlog](../validation/backlog.md).
