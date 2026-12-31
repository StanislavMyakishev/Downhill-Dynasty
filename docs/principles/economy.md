# Sprint, tricks and combat

A rider should know what can be spent, what remains at risk in the air and why the next attack changed. [Simulation](../../sim.ts) owns all balances. The [client](../../public/game.js) supplies input and the [instruments](../../public/instruments.js) use the simulation's eligibility check. Run `npm run validate` for [economy comparisons](../../tests/economy.js), integration and failure controls. See the [release checklist](../validation/release-checklist.md) for recordings.

The approved brief (local evidence) collects the manual and code evidence. The [US instructions](https://db.hfsplay.fr/files/2023/08/26/Downhill_Domination_USA_iVkAxzd.pdf#page=52) associate the flashing meter with Signature availability. The [booklet](https://www.gamesdatabase.org/Media/SYSTEM/Sony_Playstation_2/Manual/formated/Downhill_Domination_-_2003_-_Codemasters.pdf#page=8) describes sprint inputs and instruments. Links below point to interpretations of reconstructed routines. The local tuning and controller clock remain unverified against a running SCUS-97177 disc.

## S1 · Sprint spends only stamina

**IN01–05, RD01 · E03–07.** Hold left Shift with pedal in the [PC preset](controls.md), press W, Up or RT twice with the second press held, or hold the right stick button. The client queues keyboard changes across draws and the [room server](../../server.js) consumes pedal transitions in order. Other controls use the latest mask. Each queue holds 32 changes. The controller is sampled per draw. Blur cancels tap history. Starting a race clears queued inputs. No sprint during braking, flight, crashes or the countdown.

Locally one [clock unit](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/docs/findings/139-delta-time-clock.md#L28-L36) maps to one simulation step at 60 Hz. Count the release step in the gap. A [first press](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/0017EDE8.c#L15-L33) may last 60 steps. A gap of 29 qualifies and 30 fails. [Start](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/0012F8D8.c#L22-L52) above 10 and sustain above zero. Release after exhaustion. Local target speeds before terrain and modifiers are 22 and 29 m/s.

[Refill](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/001634E0.c#L33-L58) adds 0.1 per active step, locally 0.15 when ready, capped at 100 before sprint costs 0.45. Clamp at zero. At 50 the ordinary sprint ends its first step at 49.65. Keep jump preload separate. Compare the 50 m lip from 37 m at 22 m/s with identical starting charge. Count grounded decay steps before comparing balances.

## S2 · A landing pays once

**TR01–03, TR06–08, RD06 · E04, E08–13.** Check [eligibility and banking](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/001E5680.c) at 1499, 1500 and 1501. An enabled rider needs at least 1500. Display a filled bar there and keep up to 1800 internally. Grounded steps outside the landing grace period remove 0.25 locally. The readiness transition unlocks only the pose. A sustained hold counts once. A distinct second input can start another Signature. This last rule needs continuous retail footage.

Use a 100-point ordinary move to check 100, 75, 50, 25 and 25. Round each base after the reduction. Prior entries in this chain count, but only successful chains update race history. Signature retains its 1000 base. A hold beyond 0.15 seconds earns two more points per step. Sum the displayed pending bases and holds. Multiply by [1 + rotations / 2](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/001E51C0.c) and [max of 1 and (poses + 1) / 2](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/001E51E8.c), then round once. Locally flips and spins are rotations. Four distinct 12-step poses earn 2185. An unfinished rotation or held landing loses the chain. Glider entry clears it. Finishing freezes time while the airborne rider settles once.

Credit score in full, trick charge up to its cap and stamina at 0.2 per point up to 100. At 1500, a clean Signature adds 1000 to score and 300 to charge. No timed speed reward accompanies the threshold. Compare score, events, rank and ammunition exactly. Allow 0.000001 for meter arithmetic only, never for eligibility.

## S3 · Combat and team supplies

**CB01–06, PK01–02, MP01–04 · E12, E14–17.** Local combat progress converts every 300 eligible points into one upgrade, carrying the remainder. A direct melee hit awards one rank independently and excludes its score from this conversion. A successful throw pays 400 through the score path. An [upgrade](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/00130910.c#L16-L43) reaching or repeating rank five sets stock to three. Test one rescue then one throw for 3 → 2 → 1. Assistance spends first when pressed with attack. Empty riders use the stick at top rank. Preserve the [team rules](multiplayer.md) and [five-second combat guard](combat-ai.md).

The 90 m pickup cycle starts at 60 m. In order it gives one upgrade, one second of speed, 1000 points with secondary rewards, Quick Mount and a full stamina refill. The 435 m crossing pays 200 once per crossing. Black Diamond routes remain an open feature. Never grant bottles for stamina.

An unprotected crash discards the chain. Local costs are 20 stamina, 300 charge, partial combat progress and one rank down to rank one. The [reference penalty varies by rider](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/src/unsorted/001E65E8.c#L10-L20). Quick Mount consumes protection and preserves meters and rank. An ordinary saved bail continues immediately. Obstacles use safe recovery on the next step or wait for a free lane. Manual reset forfeits protection.

## Evidence contract

E01–02 retain the baseline (local evidence) and require triggered sprint and landing comparisons on the current build. E18–20 require muted HUD probes, [deliberate faults](../../tests/faults.js), matched client observations and review of all recordings. A development pass alone cannot approve a candidate.
