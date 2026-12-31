# Downhill Dynasty · Road to hosted co-op

**Planning edition 1 · Desktop web · Summit after M4.7 · Proposed releases 0.5.0–1.0.0**

**First decision.** Qualify the current bike, rider and flight build. Then prove that four friends on separate connections can finish, recover from a disconnect and rematch on Summit. Do that before authoring the other eight environments. Build the next course against the same tests as Summit.

[Release train](#release-train) · [Starting evidence](#starting-evidence) · [Reference rules](#reference-rules) · [First sprint](#first-sprint) · [Course portfolio](#course-portfolio) · [Trick coverage](#trick-coverage) · [Acceptance register](#acceptance-register) · [Hosted playbook](#hosted-playbook) · [Candidate sign-off](#candidate-sign-off) · [Tracking CSV](release-gates.csv)

## Release train

The target is a finished original downhill racer. Judge fidelity by what riders can see, decide and do, the range of terrain and events, and the consequences of skill. Keep Downhill Dynasty's own geometry, characters, animation, interface, sounds, team play and flight. Use the US PS2 release as a comparison benchmark. Record each difference. A local pass alone cannot establish reference agreement.

The version numbers are proposed product milestones. They do not change package metadata. Each line accumulates prior gates. A preview stays restricted to the audience named for that stage. Apply each gate to the features available in that version and rerun it as the scope grows. A first pass on four courses never qualifies the remaining twenty. Scope reductions require an explicit revision here and in the tracker.

| Version | What players get | Delivery order and responsible disciplines | Evidence to advance |
|---|---|---|---|
| 0.5.0 · M5 | A reliable Summit release with readable movement and both distances | QA and animation freeze a candidate, add real-camera flight and body clearance checks, repair issues, qualify again | A01–A04 and existing release checklist. Current candidate still pending |
| 0.5.1 · Private online alpha | Friends play Summit by invitation from two independent networks | Network and operations qualify a single staging instance, start, rescue, handover, finish and rematch. Explicitly warn that disconnect ends participation at this stage | H01–H03, H05–H06 on Summit. No public listing, persistent rewards or reconnect claim |
| 0.6.0 · M6 | Better cornering and a full downhill race across three different event styles | Simulation and tracks separate course data from distance, port Summit without drift, build a second environment, add slide, bank exit, landing rhythm, difficult lines, checkpoint scoring, field AI and view switching | B01–B06, C01–C04 on the first two environments, D01–D03 on current flows. Four complete courses minimum including one of each discipline |
| 0.7.0 · M7 | A broad trick system and practice that transfers into races | Animation and controls add balance, styled holds, new body poses in batches, teach them and retest combat and scoring. Network adds seat recovery before opening more rooms | T01–T05, B04–B06, H04–H06. Every move works through actual input in solo and rooms |
| 0.8.0 · M8 | All nine environments playable, complete race HUD and course selection | Environment and UI teams deliver two intermediate packs and a final pack. Finish route-specific audio, hazards, cameras, graphics presets and physical controller review | C01–C05 and D01–D04 for all 24 race courses, bot runs and invited human co-op on each |
| 0.9.0 · M9 | The complete game loop, private friends beta | Systems and UI finish event variants, career, workshop, progression, saves, party series, side events and local multiplayer. Run the entire catalogue from a clean profile | P01–P06, H01–H07. Every supported format has rules, results, replay and failure coverage |
| 0.10.0 · M10 | Public-service rehearsal with a restricted audience | Operations and QA freeze content, rehearse capacity, interruption, recovery, rollback and supported hardware, fix only release blockers | H01–H08 and all prior gates. Two independent clean rehearsals on the intended service tier, one including a replacement instance |
| 1.0.0 · General availability | A stable URL where 2–4 people create a private party, finish a series and return later with personal progress | Release owner verifies the exact candidate, opens a limited capacity ring, observes, then raises admission up to the tested ceiling | R01–R03. No pending required evidence. Roll back or close admission if a stop condition occurs |

**Dependency rules.** Track artists can prototype palettes while M5 runs. Lock course identifiers, directed routes, replay version and contact surfaces before multiplying courses. Freeze action IDs and score event ownership before creating all move clips or save schemas. Test the longest load, densest scene and slowest client early. A course, mode or cosmetic added after a review invalidates the affected assumptions and requires a new candidate. Estimate dates from the first two measured course builds and the first four new poses, including repair and review time. Do not promise dates from raw asset counts.

## Starting evidence

| Area | Verified starting point | What remains unproved |
|---|---|---|
| Build | Local fingerprint `cee313949e72` matches the [development manifest](../../Review/validation/2026-12-30T14-53-12.715Z/run.json). The [68 case records](validation/coverage.md) include 14 explicitly marked feature gaps | The [previous visual sign-off](../../Review/validation/2026-12-30T14-21-12.015Z/review.json) belongs to `6841626d4a80`. Never transfer it to this build |
| World | [Summit](../sim.ts) has a 750 m sprint and a 2400 m descent with a common start, fork, raised line, hazards and late flight. Ten rider slots in the normal field | One world and a short variant. Neither route diversity nor support for multiple course identities has been proved |
| Rider | [Motion guide](principles/physics.md) covers 72 directed pose changes and 1,152 special leg samples. [Flight preview](../../Review/validation/models/transformation.mp4) uses scripted distance. [Saddle comparison](../../Review/validation/models/saddle.jpg) samples the charged pose | Sampled vertices and fixture hubs cannot exclude clipping between samples, during network interpolation or on future bikes |
| Presentation | The [renderer](../public/view.js) uses a retro 4:3 presentation and filtered or raw output. [Training](principles/training.md) has 12 moves, assists and replay. [PC controls](principles/controls.md) include remapping and pause | Camera choices, physical pad feel, sustained frame pacing, expanded objectives, results and accessibility remain separate checks |
| Rooms | [Server](../server.js) owns rooms in memory, ticks at 60 Hz and normally publishes every third tick. [Room rules](principles/multiplayer.md) cover 2–4 people, host succession, assistance, rematch and neutral departed slots | No seat reclaim, durable room handoff, hosted capacity result or public network guarantee. A host is the lobby leader. The simulation stays on the server |
| Infrastructure | [Render blueprint](../render.yaml) builds one Node service on the free plan, with / as health check. [Fingerprint code](../tests/evidence.js) covers game assets, tests and case data | Track deployment settings, service configuration and region separately. The game fingerprint omits the blueprint. Remove unused shipped assets after a dependency audit, including checking the legacy aircraft asset against the [new rig](../public/airframe.js) |

**Current gap ledger.** IN04 and RD02 go to B01–B02. TR04–05 go to T02–T03. RC02 goes to B03. RC04–06 go to P01 and P04. PR01–03 go to P02–P03. PK03 goes to P05. VI04 goes to D02 and P06. UI02 goes to D01 and D03. RC05 includes time trials even though IN08 and TR10 already cover onboarding and training. UI02 includes objectives and history even though IN07 covers pausing. Keep these records until every subcase closes. Incomplete manual checks, including VI01–05, are additional work. [Original baseline](validation/reference.md) and [current status](validation/backlog.md) serve different purposes.

## Reference rules

Use these labels on every rule and change request.

- **M, documented.** The [US booklet](https://db.hfsplay.fr/files/2023/08/26/Downhill_Domination_USA_iVkAxzd.pdf) describes inputs, events and player feedback. Use printed pages below. Compare with the [second scan](https://www.gamesdatabase.org/Media/SYSTEM/Sony_Playstation_2/Manual/formated/Downhill_Domination_-_2003_-_Codemasters.pdf) when transcription is unclear.
- **O, observed.** A privately held US SCUS-97177 capture with scene, version, speed, input timing if known and timecode. Require a second run for repeatable claims. A montage without controls can support a visible sequence, never a precise input window.
- **T, technical lead.** [Existing technical research](validation/reference.md#technical-findings) links pinned reports about terrain queries, rendering and tricks. Use them to design stress tests. Distinguish inferred behavior and community modifications from measured console output.
- **L, established local.** Rules in [project principles](principles/gameplay.md) govern current regressions. **P, proposed local.** New numbers, course names, gates, service targets and content budgets in this plan are proposals. Move each into a versioned rule with a test before it becomes binding. Never label P as a measured PS2 value.

| Reference question | Evidence and design consequence | Comparison method |
|---|---|---|
| Can a rider choose speed, risk or precision? | M pp. 14–16, 32, 42–43 distinguish open descents, rhythm tracks, technical routes, difficult-line bonuses and nine settings. [US course descriptions](https://db.hfsplay.fr/files/2023/08/26/Downhill_Domination_USA_iVkAxzd.pdf#page=43) | Compare decision density, available alternate lines, landing visibility, time loss after a miss and average uninterrupted riding time per discipline |
| Can a player express skill on small and large jumps? | M pp. 28–30 distinguish named moves, additional styling, rotations, wheel balance and repetition. [Trick section](https://db.hfsplay.fr/files/2023/08/26/Downhill_Domination_USA_iVkAxzd.pdf#page=29) | Match short, medium and long airtime bins. Record input, first readable silhouette, release, touchdown, score, next eligibility and loss on bail |
| Is the screen useful under pressure? | M pp. 6–9, 26–27, 32–33 cover readiness, combat, race status, results and pause. [Instruments](https://db.hfsplay.fr/files/2023/08/26/Downhill_Domination_USA_iVkAxzd.pdf#page=8) | Time from cue to meaningful reaction. Ask riders what they can spend and which line is safe. Compare hierarchy and reading time using original layouts |
| Is there a reason to return? | M pp. 10–25, 36–39 describe training, trials, a 24-event combined career, specialization, tournaments, upgrades, saves and optional modes. [Career overview](https://db.hfsplay.fr/files/2023/08/26/Downhill_Domination_USA_iVkAxzd.pdf#page=13) | Trace a new player from tutorial through first upgrade, failed event, saved season and unlocked competition. Verify every reward and retry |
| What constitutes multiplayer fidelity? | M pp. 19–21 describe local competition including AI choices and score events. [Multiplayer](https://db.hfsplay.fr/files/2023/08/26/Downhill_Domination_USA_iVkAxzd.pdf#page=21) | Evaluate local competition separately. Internet team rescue, shared spending, flight, PC mapping and online continuity are Downhill Dynasty rules |

**How to decide alignment.** Create one comparison row per question and discipline. Record reference ID, timecode, conditions, units, sample count, spread, candidate run, difference, confidence and decision. For timing use at least five comparable attempts per condition, report median and range, and record frame rate and uncertainty. Use normalized quantities such as warning time in seconds and forks per riding minute when scale differs. Separate original scene motion from capture frame duplication. Compare direction of effect before magnitude. Define the allowed difference before evaluating the candidate. A contradicted finding stays open until reproduced. Mark each row aligned, intentional difference with rationale, divergent, or unknown. Unknown timing bars a numerical parity claim. Missing proof for a required gameplay outcome blocks that gate.

Keep the approved split stamina and trick meters, readiness for Signature only, one bottle pool per rider, readable PC controls and optional training. Keep flight on designated courses with a bicycle-only alternative in the portfolio. Preserve original creative work and verify provenance for shipped media. Separate licensed media, brand cameos, archival extras and exact disc layouts from the functional target.

## First sprint

1. **Freeze evidence before edits.** Resolve the fingerprint using [the existing runner](validation/README.md). Open the latest development logs, previous review, [One Legger comparison](../../Review/validation/trick-audit/01-one-legger.mp4) and flight preview. List flags and deliberately reproduce the former crossed-knee, high-seat and instant-aircraft faults in test copies. Record a failure for the intended reason.
2. **Capture a baseline RC.** Run the full release workflow against the untouched build. Inspect both course lengths, including the frame before and after each flight endpoint. Preserve the verdict even if rejected. Do not overwrite the 4.7 release.
3. **Implement A02–A04 in the existing browser probes and evidence manifest.** Keep diagnostic cameras out of production. Add checks for missing recordings, duplicate or frozen frames and invalid event order. Add a dedicated review verdict for flight, body fit and remote motion. Run both development and release workflows anew as soon as the fingerprint changes.
4. **Open staging work in parallel with review.** Write the room protocol and service budget. Prepare a staging-only configuration, no public invite. Rehearse H01–H03 and H05–H06 after M5 sign-off. Fix the earliest divergent simulation tick or visible frame, replay the negative control and rerun the gate.
5. **Authorize course production after proof.** Port Summit to the course registry behind a parity fixture, then author one independent course. Demonstrate the same event, replay and network contract on both before starting bulk production.

Deliver the case changes, failed and repaired traces, labeled real-camera recording, independent reviewer notes and build-specific verdict together. Do not mark the current rig release-ready on the basis of its preview.

## Course portfolio

**Proposed scope.** Nine original environments, 24 independently authored race courses, eight per discipline. This is a local content budget. The documented 24-event career does not establish a retail count of unique courses. Practice, short cuts of longer courses, mirrored layouts, arena, jump park and parallel slalom do not inflate the total. Each listed ID has its own traversable line, event setup and evidence folder.

**O** is open descent with meaningful risk versus time choices. **T** is technical downhill with precise steering, recoverable mistakes and overtaking pockets. **X** is cross racing with berms and jump rhythm. The working names below can change while IDs remain stable.

| Pack and location | Race IDs | Distinct course decisions | Most revealing camera or collision test |
|---|---|---|---|
| M6 · Summit | O01, T01 | Retain the long volcanic descent with optional short event. Build a separate observatory service trail with staggered retaining walls | O01 cave light to sky, wheel deployment, coast beyond beach. T01 inside scrape versus airborne wall clearance |
| M6 · Ochre Basin | O02, X01 | Choose a broad wash or exposed shelves. Chain pump rollers through two opposing banks | Separate dust from a landing edge. Backside landing gains speed while a short jump hits the face |
| M8a · Alder Works | O03, T02, X02 | Take the lower river or trestles. Thread staggered timber stacks. Race mill-yard doubles | Decks need actual undersides and side contacts. Test a rider below another on the same map coordinates |
| M8a · White Signal | O04, T03, X03 | Pick a wind ridge or sheltered bowl. Brake through frozen switchbacks. Link snow berms | Whiteout must preserve lip contrast, route flags, shadow separation and opponent silhouettes |
| M8b · Rain Market | O05, T04, X04 | Trade a canal path for raised courts. Cut through wet alleys. Sprint under viaducts | A low bridge must clear the rider and displace the camera without hiding the next turn |
| M8b · Bell Quarry | O06, T05, X05 | Traverse quarry benches. Thread cut-stone gates. Race alternating spoil ridges | Stress rock corners at maximum closing speed and reset beside occupied gates |
| M8c · Beacon Moor | O07, T06, X06 | Cross exposed heath or use a drainage channel. Descend stone steps. Ride turf bowls | Track flags remain distinct in fog. Check steering control over successive small drops |
| M8c · Neon Quay | T07, X07 | Turn through freight decks. Jump containers along a floodlit yard | Prevent reflections from looking like pickups. Read dark barriers and warning cues against lights |
| M8c · Cloud Orchard | O08, T08, X08 | Choose irrigation cuts or windbreaks. Brake through terraced walls. Finish on linked offset doubles | Test leafy foreground occlusion, narrow exits, repeated airborne merges and finish settlement |

**Course contract.** Introduce a versioned registry shared by the authoritative simulation, renderer, lobby, replay and AI. Use stable course ID, revision, valid mode and seed. Include start grid, directed edges, lane and height samples, collision surfaces, allowed traversal layers, material response, gates, progress order, branch merges, resets, hazards, pickup sockets, AI lines, camera constraints, finish and coast space. Tie visual meshes and contact geometry to the same authoring data. Validate independently using surveyed sample points. Distance alone cannot distinguish stacked decks or unequal shortcuts. Define rank by mandatory gate order and normalized progress along the active branch, then crossing time at finish. Block skipping a gate by jumping between layers.

**Port sequence.** Save Summit traces before extraction. Keep its scalar coordinate adapter until the new data path agrees on all unchanged fixtures. Compare 750 m and 2400 m at matching ticks, including both branches, contacts, scores and camera targets. Require exact event identity, order and flags. Investigate every unexpected float difference over 0.000001 in the same runtime. Store revisions with ghosts and reject mismatches visibly. A new course must load without adding course-name conditionals to the general simulation.

**Course acceptance package.** For each ID supply a route diagram, directed edge list, intended hazards, allowed equipment, safe reset cells, sight-line landmarks, spawn and finish volumes, expected duration range from clean runs, fastest tested route and alternate route, and asset budget. Require a clean reference run on each legal line. For O require at least two decision points with a real time or reward tradeoff. For T require at least two passing pockets and a bypass or safe reset for each choke. For X require a bank on each side and at least two linked sets where mistiming measurably hurts exit speed. A reskin cannot pass by counting different props.

### Visual direction and comparison sheet

Use a strong rider silhouette, grounded contact shadows, depth from terrain value and fog, a readable first turn and a consistent pickup language. Keep rider, helpful items, incoming danger and purely decorative motion distinguishable without sound or color alone. Design each location around one distant navigation landmark, one mid-distance line cue and one near-field contact material. Let speed effects soften the frame edges only while the intended line and warnings stay readable. Test the chosen look against the raw presentation. Avoid using motion blur to hide animation faults.

Compare equivalent situations at the same aspect ratio and time relative to an event. Keep the reference frame private. Pair the candidate's final composited frame with the same tick's geometry and HUD overlays. Review the following worksheet for every environment, repeating at highest boost and in the densest supported pack.

| Scene | Measurements | Acceptance decision |
|---|---|---|
| Start and acceleration | Rider height as a fraction of viewport, visible horizon, visible opponents, time until turn sign can be identified | Compare normalized ranges with observation samples. Require rider and first choice visible when control begins |
| Branch or hazard | Seconds from first legible cue to last safe steering input. Establish that last tick by replaying progressively later turns | Proposed minimum 0.75 s on the signposted main line. Record exceptions for optional blind challenges with a visible bypass. A hidden mandatory turn fails |
| Takeoff to landing | Time with visible landing, silhouette against the sky, predicted contact versus wheel shadow, contact frame and first steerable frame | Zero unexplained wheel float, ground penetration or control behind an obstruction. Verify the actual touchdown surface on upper and lower decks |
| Crash, rescue and remount | Frames without a visible player, obscured exit interval, warning duration and return of actual steering response | Track fallen and protected states separately. Show the safe line by the first actionable frame. A camera correction must not conceal a second threat |
| Dusk, rain, fog or cave | First visible pickup and obstacle, fog transition, shadow flicker, contrast with and without filter | Require a safe decision on both settings. No effect may hide a solid obstacle until after commitment. Capture the darkest and brightest frames |
| Menu to results | Unprompted first correct selection, accidental input count, legibility during overlap, reconciliation of final numbers | Identify mode, current action and reward source from the visible screen. Every displayed amount traces to a server event or solo ledger |

## Trick coverage

Count **poses**, **rotation directions**, **ground skills** and **modifiers** separately. The current twelve training cards represent seven ordinary postures, Signature and four rotations. The manual lists 28 named aerial combinations across its two tables. That measures breadth only. It does not imply 28 independent skeletons or require 28 hotkeys.

| Batch | Player goal and content budget | Motion checks |
|---|---|---|
| Retain seven | One Legger, Cliff Hanger, Double Can Can, Bar Hop, Superman, No Hander, Tabletop | Verify planted feet, bar stance, deliberate same-side sweep, toes over bars, rear extension, hand release and bike roll respectively |
| A · Four | One-hand release, both feet free, wide extension, forward gaze dip | Opposite grip stays attached when required, soles clear pedals, shoulders and neck stay within limits |
| B · Five | Side kick, opposite-side leg sweep, crossed extension behind saddle, scissor kick, heel tap | Specify the allowed crossing interval. Independently track both knee poles, saddle clearance and heel separation |
| C · Four | Kneeling support, feet beyond bar, seated extension, rearward recline | Validate load-bearing contact, no thigh through stem, believable centre of mass and reachable hand return |
| D · Four | Twisted tuck, one-hand reach behind, trailing stride, side roll with a free limb | Torso and bike have distinct axes. Inspect spine, leading foot, angular velocity and unwind |
| E · Four | Inverted reach, vertical extension, rear hand transfer, rotating split | Use longer airtime opportunities. Show partial failure, abort into neutral, bail and recovery. No arm stretching through the wheel |
| Special and modifiers | At least one distinctive Signature per launch rider, forward and backward flips, left and right spins, manual, stoppie and a timing-based style modifier | Declare which combinations can coexist. Block doubles, require real angular travel, and show loss of balance and landing state |

**Input policy.** Keep all existing defaults, including the Legacy preset. Prototype a small set of selectable trick banks with a stable action per slot. Show the selected bank before a jump. Practice can assign any compatible pose. Test changing banks during a held move, conflicting chords, steering, airborne attack and jump release. Lock the active move until explicit release or a defined transition. Use a timing or direction modifier for styling, teach it separately, and avoid requiring simultaneous keyboard chords beyond the tested devices. Keep a direct accessible alternative. Select the scheme after testing on a laptop keyboard and physical controller.

**Per-move record.** Give every move a stable ID, allowed states, exact binding hints, unlock, intended airborne duration, entry/hold/return phases, contact targets, allowed crossings, joint constraints, minimum readable silhouette, payout rule, interruption behavior and training fixture. Use the same definition for the client, scoring validation, network identity, catalogue and replay. Generate labels and guide media from the current assignments and reviewed rig. Count two motions as distinct only if blind reviewers can distinguish their key posture at gameplay scale.

**Transition denominator.** The current nine-state pose matrix includes neutral and eight poses. For a fully connected neutral plus 28 regular and one Signature, test 30 × 29 = 870 directed changes for that loadout, then hold each state separately. Recompute from the actual legal graph per rider. Test every forbidden edge for rejection without points or a visual jump. Test rotations and style as overlays in both orders. Include low air, peak, late touchdown, mid-transition interruption, wall impact, attack, finish, transformation and remote interpolation. Reuse existing one-leg exceptions only on the applicable moves.

## Acceptance register

These are **planned acceptance gates**, not passing tests. The CSV mirrors these IDs for assignment. Copy it per candidate, fill in owner, measured result, run, reviewer and verdict, and attach it to the private evidence folder. The first target column indicates when the gate begins. Repeat all applicable rows thereafter. Existing IDs link back through [case coverage](validation/coverage.md). Add or extend stable executable cases, owners, commands and evidence when implementing each gate. A range includes intervening IDs where defined. Preserve historical findings.

For every row record normal, boundary and adverse runs. Verify the setup actually exercised the event before judging the outcome. Include a deliberately broken private fixture or a preserved failure. Reproduce with the same initial conditions twice, then vary the seed. Compare measured results against independent expected values. Pair visual and state checks wherever a user-visible effect is promised.

### A · Rider integrity and visual baseline

| ID | Owner and existing cases | Procedure and pass condition | Failure control and retained evidence |
|---|---|---|---|
| A01 | QA · QA01, CL08, VI01–03 | Run the complete candidate process. Check menus, all recorded scenes, actual player view, multiplayer and audio. Resolve each visibility flag with an adjacent frame and state explanation | Hide the only exit and drop one required recording in private copies. Both must fail. Retain the manifest and signed observations |
| A02 | Animation · CL08, TR01–02 | At rest, pedal, max charge, crouch, landing, attack and recovery sample 16 crank phases and both lean extremes for every rider and bike fit class. Check skinned triangles or conservative body volumes against seat, frame, bars and wheels. Tag intended contacts. Zero visible penetration or impossible joint bends | Restore the previous saddle height and a reversed knee target. Save side, rear and chase overlays, maximum penetration and worst tick. Isolated vertex readings cannot certify contact |
| A03 | Rendering · RD06 | Drive O01 normally and capture 2116–2156 m and 2274–2314 m in both local and remote views. Sample 65 deployment positions in both directions plus boundary ticks. Verify same wheel identities, continuous hub travel, symmetric turbine axes, panel clearance, tucked limbs, hood closure last and restored pedal contact. Check a fresh snapshot in mid-flight | Force a model swap, jam one panel and leave a stale transform at zero separately. Record labeled 60 Hz simulation trace and continuous real-camera video, including landing and steering afterward |
| A04 | Camera · VI02–03, MX01, TR07 | Replay lip, fork, pass, hard, slide, cave, rescue and airborne finish. Probe rider and a point 3 m ahead plus both reachable lane edges at each tick. Require upright rider and a readable legal exit whenever control returns. Explain false obstructions with actual geometry | Insert false occlusion. Inspect slide tick 201 and airFinish frames 16–21 in the existing fixtures. Save the last blocked and first clear frame, time and input state |

### B · Riding, collisions, opponents and economy

| ID | Owner and existing cases | Procedure and pass condition | Failure control and retained evidence |
|---|---|---|---|
| B01 | Input · IN01–06, RD03–05 | Repeat left and right at identical speed with steer, slide, brake, double tap, held repeat and out-of-window tap. Require a controlled yaw and speed cost only for valid slides. Restore traction without a steering snap. Verify opposite inputs and blur cancel | Disable the slide branch. Keep yaw, speed, lateral path and input mask at threshold minus one tick, exact and plus one |
| B02 | Physics · RD01–02, TR08 | Match entry speed, grade and gear. Compare high and low bank, wrong direction and airborne crossing. Only a valid grounded high line earns the exit cue once. Compare backside, flat and uphill landings. Require better exit speed on the aligned landing and a failed extreme lean | Pay twice across adjacent samples. Save entry and exit velocity, contact normal, flight time and HUD cue count |
| B03 | Racing · RC01–02, PK01–02 | Ride difficult line, bypass, enter then leave early, respawn and reverse through the marker. Icon only while eligible. Award once per valid completion. In eligible events compare third and fourth at a checkpoint and a tie with deterministic order | Duplicate a gate and omit a required edge. Keep crossing tick, rider IDs, points, charge and results ledger |
| B04 | Contacts · CL01–08, MX01 | Repeat the [platform sweeps](principles/collisions-camera.md) on both sides. Use relative inward limit 5.5 minus 1.1 times absolute weight shift, test ±0.01 m/s and equality. Extend 22, 30 and 36 m/s sweeps to new assets and actual maximum boosted speed. Free, graze, blocked, overhead and fully occupied recovery must resolve correctly | Remove a thin face and bypass occupancy. Save contact maps and post-reset steering. No tunneling, invisible hit, double reset, reset into a rider or fall through deck |
| B05 | AI and combat · AI01–04, CB01–06, MX01 | Run both fork passes, a blocked pack, all five weapon tiers, allies, line-of-sight breaks, dodged and late turns. Trigger a real bot launch. Current local warning precedes resolution by 52 simulation steps. Require one target, one decision and one reward. Confirm five-second guard boundaries | Suppress HUD warning with sound muted and allow a protected hit. Preserve server event stream, target and shooter views, reaction window and hit ledger |
| B06 | Economy · IN05, TR01–03, TR06–08, PK01–02, MP04 | Check separate pools at zero and cap, Signature at 1499, 1500 and 1501, no speed bonus for readiness. Check 100, 75, 50, 25, 25 base repetitions, crash and Quick Mount, upgrade carry, top-rank refill, rescue plus throw from one stock. Compare [economy rules](principles/economy.md) after each event | Re-credit an event or split the ammunition pool. Require exact score, rank and inventory, meter error at most 0.000001, no tolerance on eligibility. Save before and after each event |

### C · Course production

| ID | Owner and existing cases | Procedure and pass condition | Failure control and retained evidence |
|---|---|---|---|
| C01 | Tools · RD03–06, RC01 | Validate every directed branch reaches finish, each required gate is reachable from every legal prior gate, surfaces are finite, and every reset and spawn has usable space. Reject overlapping triggers, wrong layer, missing dependencies and unbounded recovery waits | Break one link and swap one collision layer. Retain a graph with every legal edge traversed and rejected illegal crossings |
| C02 | Environment · CL01–07, VI02 | Physically ride every decision at slow, typical and maximum legal speed. Verify collision boundary against visible mesh at corners, undersides, seams, jump lips, banks and water. An alternate route must show a measurable choice. Repeat with a missed jump and a safe bypass where offered | Move the collider without its mesh. Keep labeled cross-sections, landing clearance, route times, recovery cells and complete chase runs |
| C03 | Field · AI02–03, RC01 | Per course run 30 fixed seeds with standard field, then a braking blocker and forced branch choice. Every bot must finish within a predeclared course timeout. Check lane continuity and repeated crash loops. Preserve Summit's existing 12,000-step test and fork thresholds | Force all bots onto one branch. Save per-rider finish distribution, falls by edge, passes and maximum ordinary lateral displacement |
| C04 | Network · MP01–04, RC03 | Per course run 2, 3 and 4 clients in race and co-op, then rematch. Exercise every branch, one independent human pair from different networks per course and a full-party human run per environment. Compare map revision, branch, rank and finish on matching ticks | Give one client a stale map. Start must be refused with a recovery path. Require 144 automated course and room combinations before extra variants at M8 |
| C05 | Art · VI01–03, VI05 | From each route capture start, choice, difficult hazard, worst pack, recovery and finish at both display settings. Compare terrain contrast, coherent scale, contact shadow, incoming weather, silhouettes, detail changes and frame time on the same route | Suppress a cue and force late prop loading. Save synchronized footage, worst frame, device profile and readable-line verdict for each environment |

### T · Skills and transitions

| ID | Owner and existing cases | Procedure and pass condition | Failure control and retained evidence |
|---|---|---|---|
| T01 | Rig · TR01–02, CL08 | Enumerate the legal graph at 16 crank phases. For current poses hold 14 ticks, measure 12 transition ticks. Keep first joint step below 0.15 m, any step below 0.55 m, neutral excursion above 0.45 m. Apply [pose-specific constraints](principles/physics.md) as well. Define separate measured limits for new short gestures before acceptance | Snap one blend and twist a knee without changing speed. Save joint paths, allowed contacts and labeled entry, hold, interruption and exit videos |
| T02 | Skills · TR04, TR01–03 | Enter base then style at earliest, latest and invalid ticks. Require one eligible variation, distinct visible pose, readable pending value and correct landed delta. Repeat, release too late and crash. Invalid input cannot create a fresh base or extra charge | Reapply modifier on every held tick. Save before and after score arithmetic and active action IDs |
| T03 | Balance · TR05, IN04 | Enter front and rear balance on flat and grade. Overcorrect, feather, brake, collide and drop off a lip. Correct weight extends the stable interval. Only the supporting wheel contacts while balanced. Loss of balance exits and stops scoring | Freeze balance or accrue airborne wheel points. Save support contact, pitch, duration and termination reason |
| T04 | Motion · TR06–08, RD06 | Cross each legal pose with rotations and direction, early and late release, bail, rescue, flight entry and simultaneous timing-line crossing. Require front wheel down first on forward flip, up on backflip, correct spin sign and no unfinished rotation payout. Frozen finish time and one settlement | Reverse rotation or bank on both finish and landing. Review neutral through first controllable frame at 20, 30 and 60 draws/s and remote snapshot cadence |
| T05 | Training · IN06–08, TR10 | Select every move with remapped keys, Legacy and controller. Complete once and fail once, retry at 0.4× and 1×, replay, then execute unassisted in a race. Require matching name, hint, pose, result and replay. No training assists in public races | Stale a binding and substitute another preview. Save input sequence, catalogue ID and a paired practice and race recording |

### D · Interface, controls and presentation

| ID | Owner and existing cases | Procedure and pass condition | Failure control and retained evidence |
|---|---|---|---|
| D01 | UX · IN06–08, UI01–02 | Fresh profile → solo → tutorial → practice → return → invite → join → rematch. Repeat with stored settings, keyboard only and gamepad only. Check escape and focus at every screen, skipped tutorial and one hint at a time. Solo freezes. Online menu releases inputs while server time advances | Stick a held action across a dialog. Save focus order and state trace. At least four of five first-time testers must join and perform a first landed trick without spoken instruction |
| D02 | Camera · VI01–04 | Test chase near and far, momentary rear view, restoration, raw and filtered presentation, resize, 4:3 and wide layouts. Trigger changes on corners, in flight, during impact and in a pack. No steering inversion, stale lens, geometry through camera or lost landing. Apply A04 to all play views | Leave rear view active after blur. Keep paired recordings at 1024×768, 1280×720 and 1920×1080 with route and HUD visible |
| D03 | HUD · UI01–02, CB04, RC01, MP04 | Layer standings, speed, time, checkpoint, objective, coaching, pending trick, empty ammo, incoming attack, rescue and network state. Define display priority. Warnings must survive cosmetic notices. Pause exposes bindings, objective progress, move history, mix and settings. Results reconcile place, splits, awards, team outcome and next action | Use long labels, high UI scale, max counters, muted audio and color-independent cues. Save bounding-box overlaps and actual canvas screenshots. Zero clipped required values or obscured safe exit |
| D04 | Audio and devices · AU01–02, IN03, VI05 | Test physical pad drift, disconnect while steering, reconnect, keyboard rollover, controller prompts and focus. Verify countdown, wheel surface, collision, attack, rescue, landing and results cues with mix, ducking, mute, reload, denied audio startup and missing optional voice | Block optional audio. Race must remain understandable and controllable. Save hardware IDs, signal trace, listen-through verdict, frame and input timings |

### P · Finished game loop

| ID | Owner and existing cases | Procedure and pass condition | Failure control and retained evidence |
|---|---|---|---|
| P01 | Events · RC01, RC04–05, TR10 | Exercise single race with and without AI, free exploration, score competition, timed run, personal ghost, reference pace and freestyle objectives. Each has a distinct winning or completion condition, restart and results. Practice never writes ranked records | Use an incompatible ghost and finish with one missed objective. Explain rejection and show unmet task. Save event rules, clock, objectives and results |
| P02 | Progression · PR01–02 | Complete a 24-event combined season plus open, technical, cross and style paths. Require unlocks, distinct original riders, equipment categories, visible tradeoffs, sponsor goals, affordable upgrades and a reachable finale. Compare stock and upgraded on identical grades. Default hosted competitive equipment to equal performance | Fail, retry, reload and replay a receipt. No impossible unlock, unpaid item, duplicated currency or online advantage from a local edit. Retain full progression and balance ledger |
| P03 | Series · PR03, RC03–04 | Complete an arcade sequence and create, save, reopen and finish custom series of 1 and 12 rounds. Reject 0 and 13 under proposed limits. Include tied standings, a guest without career unlocks, leader loss between rounds and shared co-op objectives | Remove a course revision. Require safe rejection before start, deterministic tie break and one series award. Save round-by-round totals and next host |
| P04 | Side events · RC06 | Play a distinct combat arena with timed and elimination rules, a landing-dependent jump challenge with target multipliers, and a two-rider parallel slalom with side swap. Exercise simultaneous last hits, buzzer, missed target, bail, missed gate and tie | Pay a failed jump or count a hit after elimination. Save terminal state, both result screens and award ledger |
| P05 | Tools and saves · PK03, PR01–03 | Edit pickups only on valid sockets. Save, load, revert and share a validated private preset. Reject hidden geometry, invalid counts and wrong revisions. Test schema migration, interrupted write, corrupt slot, storage unavailable and clean-profile recovery | Duplicate a reward receipt and truncate a save. Last good save remains readable. Keep migration fixtures and before and after totals. Exclude custom layouts from standard records |
| P06 | Local play · VI04, RC04–06 | Support 2–4 locally for advertised competition, two-player horizontal and vertical layouts, and individual cameras and inputs. Exercise disconnect, pause, independent prompts, audio focus and finishing at different times | Route one pad to two seats. Verify independent steering, readable split HUD, no camera crosstalk and hardware budget at four views |

**Mode contract.** At 1.0 all 24 core courses support solo, 2–4 online race and team co-op. Include AI on/off for private racing. Offer training, career and record ghosts solo. Offer custom series solo, online and local. Include score competition, arena and jump challenge as competitive side modes, and slalom for two. Use an explicit compatibility grid in the lobby and match validator. A team alternative must state its shared objective before it can be called co-op. Never advertise co-op on an unsupported side mode. Persist awarded online receipts server-side against a pseudonymous profile, with local import deduplicated by receipt ID. Keep local-only progression separate from competitive state. Use local profiles with export and restore as the proposed minimum for personal saves. State the storage boundary before play. Cross-device accounts, ranked leaderboards and public matchmaking are separate future decisions.

### H · Hosted co-op

| ID | Owner and existing cases | Procedure and pass condition | Failure control and retained evidence |
|---|---|---|---|
| H01 | Service · MP01–02 | Deploy an isolated staging build. Check HTTPS, WSS, asset hashes, service readiness, cold and warm invite URLs, fresh and stale caches. Create, join, copy, leave, expire and reject wrong-version, full, missing and already-running rooms. Host may start only with 2–4 connected | Attempt a guest start and an incompatible client. Both leave the running controls unchanged. Save sanitized session logs and lobby video from independent networks |
| H02 | Multiplayer · MP01–04, CB06, RC03 | Run both Summit lengths in both modes with 2, 3 and 4 clients. Exercise rescue in both slot orders, Q and attack together, empty retry, downed receiver, safe lane blocked and bot finish first. Compare first to last human at 1199, 1200 and 1201 ticks | Corrupt one remote ammo count and duplicate one burst. Require exact agreement at common server ticks, no ally damage, one spend, team window through 1200 inclusive, and clear separate win and bonus displays |
| H03 | Lifecycle · MP02–03, IN07 | Leave in lobby, countdown, jump, rescue and after finish. First connected survivor leads. During play slots stay stable, departed input goes neutral, empty rooms close. A rejected start changes nothing. Rematch only after every connected rider has settled for over two seconds with at least two connected. Compact slots and clear inputs | Retain a held attack or allow early start. Save leader, slot index, input sequence and both survivors' next race through first fresh input |
| H04 | Recovery · MP01–04 | Interrupt a connection for 1, 10, 29 and 31 seconds. Proposed lease 30 s. Reclaim same seat before expiry with valid proof, rotate proof, invalidate old connection and send full authoritative state. Reject expired, duplicated or wrong-race claims. Test return after finish and rematch | Deliver late old input after reconnect. No teleport caused by stale state, duplicate reward, orphan authority or other player's takeover. Save seat lifetime and synchronized views |
| H05 | Transport · MP01–04, AI01 | Exercise the network profiles below with sustained controls and one-tick actions. Verify each accepted input once, continuous rendering, bounded pending data, visible degraded state and fresh full snapshot after interruption | Stall one receiver while others continue. Keep input to server and display times, update gaps, buffer sizes and tick comparisons. No silent loss of rescue or retained steering |
| H06 | Security · MP01–03 | Validate origin, message schema, bounds, permissions, room isolation, expiring invitations, capped admissions, heartbeat and input rate on the owned staging server. Redact links and credentials. Check that unauthorised actions cannot change game state | In controlled tests supply invalid action types, expired invitations and duplicate requests. Require safe rejection, no secret in logs, no effect on a second room and normal valid play afterward |
| H07 | Capacity · VI05, MP01 | Run capacity ladder and sustained soak below. Include max field, mixed courses, clients cycling rooms and one slow receiver. No room leak, growing queue, runaway catch-up, crash, lost settlement or budget breach. Reject overflow clearly without disturbing accepted rooms | Exceed the configured room cap by one. Save workload, CPU, memory, tick lag, bytes, close reasons, room counts and per-room percentiles |
| H08 | Reliability · MP01–03, PR01 | Replace an instance mid-race and during results. Rehearse planned drain, failed readiness, storage outage, backup restore and rollback. Confirm a single writer per race, session recovery or explicit void under the documented policy, and exactly one durable result | Retry an already committed result after restart. Compare receipts and balances before and after restore. Log shutdown, recovery, rejected joins, service version and elapsed time |

### R · Launch decision

| ID | Owner and existing cases | Procedure and pass condition | Failure control and retained evidence |
|---|---|---|---|
| R01 | QA lead · QA01 | Reconcile every case, course, rig, mode and supported platform with the frozen build. Verify the review, evidence, reference differences and open-issue list. No unknown required outcome | Remove one required verdict in a copy. Verification must fail. Archive candidate manifest and decision register |
| R02 | Operations · H01–H08 | Promote the reviewed artifact to a limited production ring. Run cold entry, two-network invite, rescue, finish, rematch, save and rejoin against the public URL. Verify limits, alerts, support instructions and rollback artifact before expansion | Fail a staging readiness check first. Require traffic blocked, known-good service restored and a timed operator record |
| R03 | Release owner · all | Review 24 hours at limited capacity with at least 30 completed human party sessions across all sizes. Expand only within tested load with no critical defects or service budget failures. Publish supported devices, modes, limitations and changes | Exercise a stop decision in rehearsal. Record denominator, failures, exclusions, owner, verdict and follow-up. Insufficient traffic extends observation |

## Hosted playbook

### Room semantics

Keep [server authority](principles/multiplayer.md). Clients send actions. Only the server decides position, hits, inventory, rank, finish order, eligibility and payouts. Store protocol, build, course ID and revision, event configuration, race ID, seat, server tick, accepted input sequence and event sequence. Separate held actions from one-shot events. Discard stale generations. Acknowledge one-shot actions and deduplicate repeats. Coalesce obsolete position updates for a slow client without discarding financial or gameplay events. Compare authoritative snapshots at equal ticks, never interpolated screen positions from different clocks.

Use the current team rule for uninterrupted parties. First place by a human is a team win. All starting humans finishing within 20 seconds earns a separate bonus. Preserve one inventory per rider. Assistance spends before throwing, boosts humans for two seconds and permits safe recovery within two steps when a lane is free. A bot win and a close team finish are different signals.

**Proposed disconnect policy for M7.** Keep the original roster for team bonus. An unfinished rider whose lease expires records DNF, earns no completion and cannot silently make the smaller team eligible. A rider already finished retains their result. A guest may reclaim a seat but never displace a valid leader. Last disconnect retains a bounded recovery record until lease expiry, then deletes the empty session. A valid rematch invalidates prior leases and starts a fresh generation. Test this deliberate revision to today's immediate empty-room deletion and live coasting. Show remaining time, current host, bonus eligibility and whether progress is safe to retry.

### Hosting stages and operations

1. **Private staging.** Use only the Summit application as the deployment root. Build locked dependencies and generated assets in CI. Keep recordings, test captures, secrets and reference files out of the web root. Pin runtime, commit, asset hashes, protocol, course revisions, service tier, region and configuration digest. Serve one origin over HTTPS/WSS. Separate liveness from readiness. Mark ready only after the simulation advances, required course indexes and assets load and any required shared store responds.
2. **Private alpha.** One authoritative process, explicit admission cap, isolated invitations, visibility into active rooms and support for closing admission. Render free services can sleep after idle periods. Measure cold entry independently and use an always-on tier for the public rehearsal. [Render free service behavior](https://render.com/docs/free)
3. **Friends beta.** Retain one owner for each active room. For replacement or horizontal scaling use an external room directory, expiring ownership with a generation check, shared snapshots plus ordered input/event records and idempotent result receipts. A gateway routes clients to the current owner. Refuse mutations if ownership becomes uncertain. Random socket routing alone cannot guarantee that friends reach the same room. [Render WebSockets](https://render.com/docs/websocket)
4. **Maintenance.** Stop new starts, signal clients, drain or checkpoint active rooms and release ownership before shutdown. On replacement, load the latest verified state, replay ordered events and reject stale generations. A validated recovery resumes within the seat lease. If state is missing or contradictory, void visibly, preserve prior committed rewards and offer a retry. A void in the planned healthy replacement test fails H08. Test the actual shutdown budget. [Render deploy lifecycle](https://render.com/docs/deploys)
5. **Safety.** Use server-side permission checks on every action, origin allowlist, short-lived invite and separate seat credentials, bounded payloads and queues, idle expiry, rate limits and minimal redacted telemetry. Never use a room code alone to reclaim a seat. Keep staging data separate. Inventory media provenance, collection fields and retention periods before launch. [OWASP WebSocket guidance](https://cheatsheetseries.owasp.org/cheatsheets/WebSocket_Security_Cheat_Sheet.html)
6. **Rollback.** Keep a tested last-good artifact and compatible persistent schema. Pause admission, checkpoint or finish sessions, restore service and content together, validate readiness, reconnect a test party, check receipts and reopen gradually. Rehearse with disposable data. Stop on duplicate ownership, balance corruption, missing backups or incompatible schema. Target service recovery within 10 minutes and zero lost committed awards.

### Proposed performance and network budgets

Record a named minimum and recommended desktop with CPU, GPU, OS, memory, browser version, refresh rate, controller and power mode. Start with current desktop Chrome and Edge on Windows and Chrome on macOS as proposed support. Review additional browsers separately. Publish support only after physical runs. A headless software renderer does not qualify performance.

| Condition | Workload | Acceptance target |
|---|---|---|
| Rendering | Three 10-minute runs per supported device after warmup. Include wet terrain, dense pack, particle effects, full HUD, deploy and four local views | Recommended 60 fps target, p95 frame interval ≤20 ms and p99 ≤33.4 ms. Minimum preset 30 fps target, p95 ≤35 ms and p99 ≤50 ms. No active-play gap over 100 ms. Measure each configuration separately |
| Response | 100 timed steering and action presses per device with synchronized video or instrumented input and display | p95 input to first local visual response ≤100 ms in solo. Distinguish immediate feedback from confirmed results. No missing accepted single actions |
| Good connection | 40 ms round trip, ±5 ms jitter, no loss | p95 press to authoritative feedback ≤180 ms and p95 update gap ≤100 ms |
| Typical remote | 120 ms round trip, ±20 ms jitter, 1% packet loss | p95 press to authoritative feedback ≤300 ms and p95 update gap ≤200 ms. At least 500 ms of visible warning before resolution in the controlled target test |
| Severe | 250 ms round trip, ±50 ms jitter, 3% loss, then 3 s blackout and slow reader tested separately | Show degraded feedback within 2 s of silence. Restore current state within 5 s of link return on the reconnect build. Alpha must show disconnect and permit a clean new room. No incorrect result or frozen client |
| Service | 1, 5, 10, 20 four-player rooms, then increase until the first failed budget in isolated staging. Hold each for 15 minutes | p99 simulation lag ≤1 tick, no drift over 100 ms, p95 CPU and peak memory below 75% of service allocation. No growing send queues. Track egress cost per player-hour |
| Endurance | Six hours at 70% of highest passing room count rounded down, plus 100 create and leave cycles. Proposed launch floor 10 concurrently admitted four-person rooms | Cap public admission at the soaked count. Repeat at higher tier if below floor. After cleanup zero abandoned rooms or leases past expiry and retained managed heap within 10% of warmed baseline under equivalent measurement |

Apply impairment at the network layer in both directions. WebSocket is ordered, so packet loss may manifest as delayed bursts. Test application snapshot skipping separately. Use real two-network clients in addition to simulated loads. Exclude injected faults only from normal availability metrics. Require at least 99% successful eligible joins and 99% sessions reaching a consistent final state in a 500-session controlled rehearsal, and zero disagreements or duplicate awards in any profile. Count failures by cause. For launch stop admission immediately on corruption, lost control, room data exposure, hidden playable rider or inconsistent outcome. Investigate sustained budget breaches over five minutes, revert service regressions and repeat the appropriate gate.

## Candidate sign-off

### Repeatable workflow

Run from `summit/` using the [setup guide](validation/README.md). These are existing commands. The additional gates above require new instrumentation or documented manual evidence. The current runner does not attest to all of them.

```sh
npm run validate
npm run validate -- --release
```

Save the printed release directory. Follow the [mandatory checklist](validation/release-checklist.md) and complete the generated review file after watching the evidence. Run the following only after replacing RUN_ID with that release directory's name.

```sh
run=../Review/validation/RUN_ID
npm run validate -- --check "$run"
node docs/validation/report.mjs "$run"
```

1. **Every change.** Update a rule, stable case, failure control and regression together. Record who changed the expectation and why. Preserve prior evidence. Run the affected tests and development suite. Do not edit the generated coverage or backlog by hand.
2. **Every content batch.** Sweep all routes, poses and interruption paths by simulation. Run real browser fixtures per course and legal transition, including clients at different draw schedules. Retain the failing seed and earliest divergence. Run the full catalogue on a scheduled build even when only one pack changed.
3. **Every release candidate.** Run the full workflow on one fingerprint. Watch each existing 12 fps clip in order and the 30 fps trick reel at native rate. Review new full-rate chase and remote recordings, including entry and exit without cuts. Inspect flags frame by frame and listen to audio at normal speed. Compare old and new builds with identical inputs. Never compare unrelated scenes pixel by pixel.
4. **Visual sampling.** Require a continuous chase run per advertised course, both ordinary and risky routes where applicable, the full move catalogue and every newly changed transition. For unchanged combinations review every automated flag and a seeded sample covering each source and destination, every rider fit class, each weather type and each supported camera. Include at least one real two-client recording of the same event per environment. Archive seed and denominator, including remaining unsampled combinations.
5. **Visual judgments.** Reject an impossible limb bend, a floating planted foot, a saddle through clothing, a visible model swap, a misleading collider, loss of a required warning, unreadable landing, camera inside terrain, broken shadow contact or a misleading result screen. Inspect actual motion before and after single-frame anomalies. A pixel diff is a signal for inspection. A correct state trace cannot excuse an unreadable screen.
6. **Final decision.** QA, gameplay, art and operations sign their respective gates. Require a second reviewer for the shipping visual reel and the restore drill. Keep outcomes pending, failed, blocked or passed. A missing measurement is pending. A missing environment is blocked. Neither counts as passed. Every required gate must pass. Cosmetic issues outside the acceptance scope need impact, owner and target version. A repair creates a new fingerprint and a new review.

### Evidence record to copy per gate

```text
Version / gate / stable case / owner / reviewer / status
Build / deployment digest / environment / browser / hardware / protocol
Reference label / source page or capture time / intentional difference
Course revision / route / seed / rider and bike / mode / player slots
Setup / input sequence / expected event / unit / tolerance
Normal result / boundary result / adverse result / injected fault detected
First divergent tick / video frame and fps / expected versus observed
Trace / linked uncut clip / both client views / worst frame / hashes
Repair / old failing fixture / rerun ID / residual limitations / verdict
```

**Example of correct triage.** A teammate sees a wheel snap back at landing. Preserve the affected server tick, snapshot arrival sequence and both screens. Compare the transition fraction on each side of the endpoint. If simulation values disagree, investigate course or state replication. If they agree but rendered travel differs, replay interpolation and the wheel transform at the observed draw schedule. If transforms agree, inspect visibility, camera and overlapping panels. Require the original failure to disappear in both directions, with uninterrupted bike control and no extra score event. Attach the repaired clip and regression to A03 and H05.

**Definition of done.** A first-time rider can create an invite, learn the core actions, join friends, choose any supported course, race and help teammates, survive a connection interruption, settle the same result, save progress and rematch. The entire portfolio has current evidence and the operator can safely decline new rooms, recover or revert. Claim only the measured scope of alignment.

## M6.1 · Summit course foundation

O01 now owns two named events. Its profile, split, deck list, sector spacing
and event definitions live in [sim.ts](../sim.ts). The menu, finish banners
and server use that definition. Existing clients still send distance.
[RD03](principles/physics.md#r4--one-summit-profile-for-both-events) runs
with the core suite.

For the migration only, compare [before](../../Review/m6/before.txt) and
[after](../../Review/m6/after.txt) using [the trace script](../../Review/m6/drift.mjs)
on Node 24.18.0. Hash terrain samples from −10 through 2450 m every 0.125 m,
then all ten riders and events after every tick of each pedal-only race.
Both traces and the terrain matched. Future intentional physics edits need
their own acceptance conditions.

Next, give directed routes and contact layers stable identifiers. Record
course and event IDs in replay and room messages before accepting an event
with the same distance on another course. Exercise missing edges, layer
swaps, blocked resets and branch reachability for C01. Keep C01 open until
those checks pass. O01 still contains location-specific recovery and art
rules. The observatory trail and Ochre Basin require separate qualification.
