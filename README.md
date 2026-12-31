# Downhill Dynasty

Desktop downhill mountain biking game with solo races, trick training and 2–4 player WebSocket rooms.

## Quick start

Clone the repository and run these commands from its root using Node 24.

```sh
npm ci --include=dev
npm run build
npm start
```

Open http://127.0.0.1:4187. Run `npm test` with that server running. For the screenshot check run `npx playwright install chromium` then `node check.js` on macOS. Set CHROME to use an installed Chromium executable.

## Gameplay standards and testing

See the [hosted co-op release roadmap](docs/release-roadmap.md) and [candidate gate tracker](docs/release-gates.csv) for the proposed milestones, course targets and launch criteria.

Start with the [gameplay principles](docs/principles/gameplay.md) and [contributor rules](AGENTS.md). Use the [validation guide](docs/validation/README.md) to run `npm run validate` after gameplay changes. The command starts an isolated server. For every candidate run `npm run validate -- --release` and complete the [visual review](docs/validation/release-checklist.md).

See the [case catalog](docs/validation/cases.json), [reference notes](docs/validation/reference.md), [coverage](docs/validation/coverage.md), [results](docs/validation/results.md) and [backlog](docs/validation/backlog.md).

## Summit and observatory

Choose 750 m for the sprint or 2400 m for the full descent. Try the lip near 50 m. Approach the raised route before 438 m or stay on dirt to bypass it.

Press **F1** to view and change the [PC keyboard layout](docs/principles/controls.md). Select Legacy to keep E rotations, Shift tricks and immediate resets. Both layouts save separately in your browser.

- W or Up pedals. Hold left Shift while pedaling or double-tap and hold pedal to sprint. Release after exhaustion. A/D steer, S brakes and I/K shift weight forward/back. Hold Space to preload and release to jump.
- In the air press Space again and add I/K to flip forward/back or J/L to spin left/right. J, L, U and O perform One Legger, Cliff Hanger, Double Can Can and Bar Hop. Hold C or left Ctrl with those keys for Superman, No Hander, Tabletop and Signature. Release early enough to land. Signature needs the gold READY cue at 1500 charge. Ordinary repeats lose a quarter of base value per use down to 25%. A clean landing banks the combo and refills both meters. See the [economy rules](docs/principles/economy.md).
- Use J/L on the ground to attack left/right without steering. F attacks with the current weapon on the ground or in the air. Q spends one of your bottles for team boost and rescue in co-op. A top-rank upgrade refills three bottles. Assistance takes priority over a simultaneous throw. Hold R for half a second to reset.
- Hold Tab to see standings. Escape opens the race menu and pauses solo play. Online races continue with your inputs released. Enter requests a rematch after the riders finish.
- On a standard controller use the left stick for steering and weight, RT/LT for pedal and brake, right stick click for sprint, A to jump, X to attack, B to rotate, Y to reset and RB for team boost. D-pad left, up, right and down select the four poses. Press the left stick for the advanced modifier.

## First race and training

Ride Solo shows one tip at a time. Skip tips directly or use Esc to skip or restart the tutorial. Training opens a catalogue of 12 animated tricks with your current keys. Select a trick and choose Practice for an automatic jump. Wait for the airborne cue, perform the trick and release it before touchdown. Press Enter to retry or choose Replay to see the last attempt. Switch between 0.4× and normal speed at any time. Full trick meter starts each attempt ready for Signature. See [training rules and tests](docs/principles/training.md).

## Audio

Live Commentary is enabled by default. Switch it off in Audio Mix to keep short event callouts only. This preference is local to each rider. Open Audio Mix and choose Test Mix to check the three channels. The first click or key starts audio. Volume settings persist locally. M toggles just the voice. During speech the backing track falls to 26% of its selected level, then recovers. Audio Mix shows loading and playback errors. Browser speech is a fallback if the voice file fails to load.

Run `npm run test:audio` with the server running and Playwright Chromium installed. It checks audio levels, cue coverage, ducking, mute and saved volumes. For a listening check, start Ride Solo and listen for the spoken countdown, music rising between lines, then 走走走！ in live mode or 走！ in classic mode.

For [private alpha rooms](docs/private-alpha.md) the default server is loopback-only. A hosted room requires HTTPS, a host key and an invitation for guests. Up to four people can play. Disconnecting ends participation.

## Assets

- Bike and rider LOD1 from [Tevy mountain bicycle](https://tevy.dev/models/mountain-bicycle) and [cyclist](https://tevy.dev/models/cyclist), CC0 1.0 per embedded metadata. Custom poses, props and terrain materials.
- Distant ridges sampled at half resolution from [Mapzen terrain tiles on AWS](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/281/1822.png) near Kīlauea. [Source credits](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Terrain data © Mapzen, USGS and contributors. The playable trail is procedural and does not follow a surveyed trail.
- Three.js and its bundled loaders and transcoder are copied during build. See public/lib/LICENSE and the bundled source notices. The GLBs use Basis Universal and meshoptimizer.
- Original Sound-generated instrumental and 104 Mandarin lines (49 classic and 55 additional live reactions) with a fictional narrator. The audio index uses [start, duration] in seconds. No reference footage, source recordings or commercial game data.

## Graphics pass

The default presentation uses a 512 × 448 scene in a 4:3 viewport. P switches to raw nearest enlargement. The filtered pass combines adjacent lines, adds light peripheral softness at speed and applies heat distortion in the cave. This is a progressive approximation. No interlace simulation or CRT mask. The source clip is already scaled, so there is no unique reconstruction of its filter.

The [race surface study](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/docs/findings/045-native-resolution-scale.md#L27-L40) documents 512 × 224 fields and blurred 64 × 64 shadows. The sun casts moving rider and bike shadows on the local surface. Terrain vertex colors carry baked scenery shading. The [GPU survey](https://github.com/skuza-oss/downhill-revived/blob/f1d9a0763c019a0d70f052c9b848bb629316f9c8/docs/findings/162-native-vu1-gs-phase0.md#L85-L90) reports palette textures, bilinear filtering, selective mipmaps, and widespread fog. Here we sample small grayscale maps into terrain color ramps and use vertex colors for the trail margins and lighting. The 128 and 256 pixel texture sizes, jersey graphics, HUD shapes, fog distances and display weights are artistic choices. The [Three.js texture API](https://threejs.org/docs/pages/Texture.html) controls per-map filtering independently of canvas enlargement.

Additional [CC0](https://polyhaven.com/license) diffuse maps from Poly Haven are [Forest Ground 04](https://polyhaven.com/a/forest_ground_04), [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) and [Mossy Rock](https://polyhaven.com/a/mossy_rock). The aircraft is the CC0 [Tevy stealth fighter](https://tevy.dev/models/stealth-fighter) LOD1. Graphic overlays and trackside brand designs are original.

With the server running, use node visuals.js for the menu, gate and live solo race. Use node sectors.js for fixed scene checks at nine distances. These capture to /private/tmp on macOS and do not measure performance.

## Replay and collision checks

Run `npm run regression` after building. It tests five continuous steering patterns across the entire course, checks both edges at the fork, validates AI warning and dodge behavior, and verifies that finish times cannot change. Run `npm test` with the local server active for additional scoring, target and four-client room tests. Restart the server after changing the shared simulation.

AI opponents used to hit instantaneously at fixed 135 m crossings. A center-line run could receive two knockdowns in a row. AI throws now target a lane with an 860 ms warning. Steer away or jump to avoid them. A hit briefly reduces speed and gives five seconds of protection. Attack strength and rider balance determine knockdowns. Manual resets cannot knock down nearby riders. Glowing lava along the tunnel edges burns riders on contact. The shoulder slows and redirects the rider. The fork moves riders along their chosen line and recoveries use the branch position. Keep new scenery outside the rideable width plus its physical radius and check both branches in the rendered view. The simulation tests do not detect meshes covering the camera.

The local instrument clock reads the rider's recorded finish time. Other players continue independently. After all riders land and coast through the results sequence the simulation stops advancing. Enter starts a new race when the human players have finished.

With the server running, `node compare.js phase2` generates 17 race samples, a menu capture and deck and crash fixtures in ../Review/phase2. The saved previous build captures are a fixed baseline. Use node finish-replay.js to capture landing and miss sequences in ../Review/finish. The separate private Review directory contains video frames and should never be served with the public project. The sampling script uses the same relative gate time and controls across builds. It does not force the player to a landmark. Test continuous steering, camera movement, jumps and landings live too.

Use node completion-test.js with the server running for four-client finish agreement, rematches and disconnects on both courses in competitive and cooperative modes.

## Checkpoint review

Run npm test with the preview server active. The suite includes wall-test.js and checkpoint-test.js. It exercises wall approaches, detached debris, occupied recovery lanes, isolated manual resets, mirrored ten-rider collisions, low and high closing speeds, burns, jump clearance, both finish distances and failed tricks. Use node completion-test.js for the longer four-client runs.

For a visual review run node compare.js final-pass and node finish-replay.js. The first script captures a scripted race and the second compares successful and failed aerial finishes. They write to the sibling Review directory. The private review page needs the original source images and a separate video encode. The old wall-replay.js additionally needs saved baseline code from the private Review directory.

The simulation uses short travel estimates from front and rear surface samples. The rider and loose bike use simplified collision volumes. Limb and head motion uses local constrained particles with two-link limb posing. Multiplayer synchronizes the moving body and bike. The torso and pelvis share a single gameplay collider. This does not model every bone as a rigid body. The replay frame timings include setup and software rendering. They are unsuitable as a hardware frame-rate estimate.

## Collision and animation repairs

Run npm run test:repairs with the local server running and Playwright installed. Set CHROME to an installed Chromium executable if needed. The tests exercise the animation loop, commentary errors and joint positions at matched simulation times. Run node repair-review.js for frame sequences under ../Review/repair. The private baseline under ../Review/repair/before is optional.

Side contact uses 34 cm of clearance from the rider center. A balanced rider slides until inward speed exceeds 5.5 m/s. Lean reduces that threshold. Kicks blend from the moving pedal, with 12 cm of tolerance beyond the boot and opponent body. These are arcade tuning choices. The first wide ramp spans the trail, so normal riding only reaches the side faces of the later platforms.

The server sends up to eight 60 Hz pelvis samples during falls. Clients reconstruct joint motion from those samples and interpolate the two main bodies across network snapshots. Stalls longer than the history window can skip samples.
