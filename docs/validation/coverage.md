# Coverage by subsystem

Run `2026-12-31T12-37-32.808Z` · release review complete · build `6082599de32b`

A suite pass applies only to the automated portion of a case. Manual work and missing features remain separate. See [principles](../principles/gameplay.md) for what each check establishes.

| ID | Behavior | Baseline us1 | Evidence in selected run | Source | Entry point | Repeat |
|---|---|---|---|---|---|---|
| [IN01](reference.md#in01) | Shared keys | Fixed | Passed · core, browser | L Controls | [public/game.js](../../public/game.js) | node input-test.js |
| [IN02](reference.md#in02) | Pedal and brake | Passed | Passed · core, riding | M Bike Controls | [public/game.js](../../public/game.js) | node validation-test.js |
| [IN03](reference.md#in03) | Stick response | Review | Simulated only | M Bike Controls | [public/game.js](../../public/game.js) | npm run validate |
| [IN04](reference.md#in04) | Power slide | Gap | Feature gap | M Bike Controls | [public/game.js](../../public/game.js) | See procedure |
| [IN05](reference.md#in05) | Sprint economy | Gap | Passed · economy, core, browser, handover | M Energy Meter | [public/game.js](../../public/game.js) | npm run validate |
| [IN06](reference.md#in06) | PC and legacy bindings | New | Passed · core, browser | L Milestone 4 | [public/keyboard.js](../../public/keyboard.js) | npm run validate -- --release |
| [IN07](reference.md#in07) | Pause and quick reference | New | Passed · browser, rooms, core | L Milestone 4 | [public/game.js](../../public/game.js) | npm run validate -- --release |
| [RD01](reference.md#rd01) | Jump preload | Passed | Passed · core, riding | M Bike Controls | [sim.ts](../../sim.ts) | node physics-test.js |
| [RD02](reference.md#rd02) | Banked turns | Gap | Feature gap | M Berm Boost | [sim.ts](../../sim.ts) | See procedure |
| [RD03](reference.md#rd03) | Trail boundaries | Passed | Passed · core, riding | M Technical Downhill | [sim.ts](../../sim.ts) | node regression.js |
| [RD04](reference.md#rd04) | Split routes | Passed | Passed · core | M Technical Downhill | [sim.ts](../../sim.ts) | node physics-test.js |
| [RD05](reference.md#rd05) | Draft | Passed | Passed · core | L tick | [sim.ts](../../sim.ts) | node validation-test.js |
| [RD06](reference.md#rd06) | Flight transition | Passed | Passed · core | L tick | [sim.ts](../../sim.ts) | npm test |
| [CL01](reference.md#cl01) | Platform side | Passed | Passed · core, contacts | T 162 line 180 | [sim.ts](../../sim.ts) | node validation-test.js |
| [CL02](reference.md#cl02) | Front wall | Passed | Passed · core, browser | T 162 line 180 | [sim.ts](../../sim.ts) | node wall-test.js |
| [CL03](reference.md#cl03) | Recovery occupancy | Passed | Passed · core, contacts | L wreck | [sim.ts](../../sim.ts) | node wall-test.js |
| [CL04](reference.md#cl04) | Chain contact | Passed | Passed · core | T 162 lines 156–158 | [sim.ts](../../sim.ts) | node checkpoint-test.js |
| [CL05](reference.md#cl05) | Voluntary reset | Passed | Passed · core | L wreck | [sim.ts](../../sim.ts) | node physics-test.js |
| [CL06](reference.md#cl06) | Lava and airtime | Passed | Passed · core | L lavaEdge | [sim.ts](../../sim.ts) | node checkpoint-test.js |
| [CL07](reference.md#cl07) | High speed tunneling | Review | Passed · contacts | T 162 line 180 | [sim.ts](../../sim.ts) | npm run validate |
| [CL08](reference.md#cl08) | Joint continuity | Passed | Passed · repairs | T 162 line 183 | [sim.ts](../../sim.ts) | npm run test:repairs |
| [TR01](reference.md#tr01) | Pose entry and repeats | Passed | Passed · core, economy, browser | M Tricks | [sim.ts](../../sim.ts) | npm run validate |
| [TR02](reference.md#tr02) | Chaining and failure | Passed | Passed · core, economy, browser | M Tricks | [sim.ts](../../sim.ts) | npm run validate |
| [TR03](reference.md#tr03) | Signature eligibility | Gap | Passed · economy, core, browser, handover | M Signature Tricks | [sim.ts](../../sim.ts) | npm run validate |
| [TR04](reference.md#tr04) | Superstyle | Gap | Feature gap | M Superstyling a Trick | [sim.ts](../../sim.ts) | See procedure |
| [TR05](reference.md#tr05) | Wheel balance | Gap | Feature gap | M Other Tricks | [sim.ts](../../sim.ts) | See procedure |
| [TR06](reference.md#tr06) | Flips and spins | Passed | Passed · core, economy, browser | M Other Tricks | [sim.ts](../../sim.ts) | npm run validate |
| [TR07](reference.md#tr07) | Airborne finish | Passed | Passed · core, economy | L tick | [sim.ts](../../sim.ts) | npm run validate |
| [TR08](reference.md#tr08) | Landing quality | Review | Passed · riding, economy | M landing advice | [sim.ts](../../sim.ts) | npm run validate |
| [CB01](reference.md#cb01) | Melee progression | Passed | Passed · core | M Combat | [sim.ts](../../sim.ts) | node physics-test.js |
| [CB02](reference.md#cb02) | Kick reach | Passed | Passed · core | L kickPose | [sim.ts](../../sim.ts) | node physics-test.js |
| [CB03](reference.md#cb03) | Bottle evasion | Passed | Passed · core, encounter, fairness | M Combat | [sim.ts](../../sim.ts) | node physics-test.js |
| [CB04](reference.md#cb04) | Weapon display | Fixed | Passed · core | M Combat Mode | [public/instruments.js](../../public/instruments.js) | node validation-test.js |
| [CB05](reference.md#cb05) | Crash downgrade | Review | Passed · core, economy | M Combat Upgrades | [sim.ts](../../sim.ts) | npm run validate |
| [CB06](reference.md#cb06) | Ally damage | Passed | Passed · core | L tick | [sim.ts](../../sim.ts) | node physics-test.js |
| [AI01](reference.md#ai01) | Attack fairness | Passed | Controlled attack passed | L tick | [sim.ts](../../sim.ts) | npm run validate |
| [AI02](reference.md#ai02) | Field completion | Passed | Passed · field, core | L race | [sim.ts](../../sim.ts) | npm run validate -- --release |
| [AI03](reference.md#ai03) | Overtaking and pathing | Review | Fork and pass reviewed | T 162 line 182 | [sim.ts](../../sim.ts) | npm run validate -- --release |
| [PK01](reference.md#pk01) | Pickup cycle | Passed | Passed · core, economy | M Pickups | [sim.ts](../../sim.ts) | npm run validate |
| [PK02](reference.md#pk02) | Quick Mount | Review | Passed · core, economy | M Quick Mount | [sim.ts](../../sim.ts) | npm run validate |
| [PK03](reference.md#pk03) | Pickup editor | Gap | Feature gap | M Using the Pickup Editor | [sim.ts](../../sim.ts) | See procedure |
| [RC01](reference.md#rc01) | Clock and results | Passed | Passed · core | M Timer | [sim.ts](../../sim.ts) | node regression.js |
| [RC02](reference.md#rc02) | Black Diamond | Gap | Feature gap | M Black Diamond Trails | [sim.ts](../../sim.ts) | See procedure |
| [RC03](reference.md#rc03) | Cooperative finish window | Passed | Passed · core | L tick | [sim.ts](../../sim.ts) | node test.js |
| [RC04](reference.md#rc04) | Race formats | Gap | Feature gap | M Single Player | [sim.ts](../../sim.ts) | See procedure |
| [RC05](reference.md#rc05) | Time trial and training | Gap | Feature gap | M Time Trials | [sim.ts](../../sim.ts) | See procedure |
| [RC06](reference.md#rc06) | Arena and slalom | Gap | Feature gap | M Multiplayer | [sim.ts](../../sim.ts) | See procedure |
| [PR01](reference.md#pr01) | Campaign | Gap | Feature gap | M Career | [public/index.html](../../public/index.html) | See procedure |
| [PR02](reference.md#pr02) | Shop and riders | Gap | Feature gap | M Bike Upgrades | [public/index.html](../../public/index.html) | See procedure |
| [PR03](reference.md#pr03) | Arcade and tournament | Gap | Feature gap | M Arcade | [public/index.html](../../public/index.html) | See procedure |
| [VI01](reference.md#vi01) | Field and shadow treatment | Review | Manual | T 045 lines 27–40 | [public/art.js](../../public/art.js) | See procedure |
| [VI02](reference.md#vi02) | Course visibility | Passed | Manual | T 162 lines 85–90 | [public/view.js](../../public/view.js) | node sectors.js |
| [VI03](reference.md#vi03) | Camera tracking | Review | Reviewed clips | M Views | [public/view.js](../../public/view.js) | npm run validate -- --release |
| [VI04](reference.md#vi04) | View options | Gap | Feature gap | M Views | [public/view.js](../../public/view.js) | See procedure |
| [VI05](reference.md#vi05) | Live frame pacing | Review | Manual | L draw | [public/view.js](../../public/view.js) | See procedure |
| [UI01](reference.md#ui01) | Start and instruments | Passed | Passed · startup | M Race Screen | [public/game.js](../../public/game.js) | node visuals.js |
| [UI02](reference.md#ui02) | Pause and settings | Gap | Feature gap | M Pause Menu | [public/game.js](../../public/game.js) | See procedure |
| [AU01](reference.md#au01) | Mix and persistence | Passed | Passed · audio | L sound | [public/sound.js](../../public/sound.js) | npm run test:audio |
| [AU02](reference.md#au02) | Fallback and recovery | Passed | Passed · repairs | L commentary | [public/sound.js](../../public/sound.js) | npm run test:repairs |
| [MP01](reference.md#mp01) | Race agreement | Passed | Passed · completion, handover | L server | [server.js](../../server.js) | npm run validate -- --release |
| [MP02](reference.md#mp02) | Room startup | Passed | Passed · core, rooms | L server | [server.js](../../server.js) | npm run validate -- --release |
| [MP03](reference.md#mp03) | Host succession | Review | Passed · handover | L server | [server.js](../../server.js) | npm run validate -- --release |
| [MP04](reference.md#mp04) | Team boost | Review | Passed · field, handover, rooms, economy | L tick | [sim.ts](../../sim.ts) | npm run validate |
| [AI04](reference.md#ai04) | Protection through recovery | New | Passed · fairness | L Combat | [sim.ts](../../sim.ts) | npm run validate |
| [MX01](reference.md#mx01) | Dodge beside a platform | New | Passed · encounter, browser | L Combined | [tests/integration/approach.js](../../tests/integration/approach.js) | npm run validate |
| [QA01](reference.md#qa01) | Proof of detection | New | Passed · faults, browser | L Engineering | [tests/faults.js](../../tests/faults.js) | npm run validate |
| [IN08](reference.md#in08) | First solo tutorial | New | Passed · core, browser | L Milestone 4 | [public/lessons.js](../../public/lessons.js) | npm run validate |
| [TR10](reference.md#tr10) | Training and catalogue | New | Passed · core, browser | L Milestone 4 | [public/training.js](../../public/training.js) | npm run validate |
| [MP05](reference.md#mp05) | Online motion and recovery | New | Passed · core | L Multiplayer | [public/motion.js](../../public/motion.js) | node tests/multiplayer/network.js |
