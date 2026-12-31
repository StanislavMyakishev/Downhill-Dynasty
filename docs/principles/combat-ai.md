# AI combat fairness

## A1 · The target gets a chance to react

**AI01, CB03.** Exercise the opponent's decision in [sim.ts](../../sim.ts). An injected projectile can test evasion but cannot prove launch or warning. The controlled encounter must produce a launch, an intended target and an active shot. Require the target's HUD warning before the evasive input, including with commentary muted. The thrower must not receive the targeted alert.

The local delay is 0.86 seconds. At 60 steps per second the first resolution step is 52 steps after launch. Test the HUD independently of that timestamp. The browser reads the warning region in the actual HUD canvas at every step of the encounter through resolution. It also checks the composited replay. A scheduled shot alone provides no evidence of visible warning time on a real device.

## A2 · One throw resolves once

**CB03, MX01.** With the target exposed, a hit awards the shooter 400 points once in this fixture. A successful jump or lateral dodge denies the reward. A shot locks the lane at launch. At resolution the rider must be less than 1.55 m from that lane and below 0.65 m for contact. Equality on either boundary clears the shot. Compare a stable rider, a fast lateral move and a protected rider. Keep ally and melee checks separate.

## A3 · Protection survives a fall

**AI04.** The local promise is five seconds from bottle impact. Eligibility returns at step 300 if the target is otherwise valid. The prior recovery routine replaced the shared timer with three seconds on remount. A late turn could allow another attack before the five seconds elapsed.

Keep an independent combat expiration time for targeting, melee contact and incoming shots. Recovery still controls terrain protection. Guard time must not silently extend immunity to lava, trees or walls. The [fairness test](../../tests/combat/fairness.js) holds range and ammunition constant and probes eligibility at steps 269, 299, 300 and 301. It also checks the lava edge after ordinary recovery immunity expires.

Run `npm run validate`. Review the alert, miss, hit, late turn and recovery at release. The [deliberate faults](../../tests/faults.js) disable the opponent launch and the browser separately hides the HUD warning. Each must fail its own check.
