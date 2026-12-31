# PC controls and race menu

Milestone 4.1–4.5 covers IN01, IN05–07. The [PS2 control reference](../validation/reference.md#in02) informs separate combat sides, charge and release, and double-tap sprint. Key placement, timing, browser shortcuts and network menus are Downhill Dynasty decisions. The player's goal is to aim an attack independently of steering, rotate without an unwanted jump, and inspect controls without abandoning the race.

## PC default

Use W to pedal, A/D to steer and S to brake. Arrow keys remain aliases. Hold Shift with pedal to sprint, or double-tap and hold pedal. Hold Space to charge and release to jump. I/K shift weight forward/back. On the ground J/L attack left/right, independent of steering. F keeps the original attack behavior, including in the air. Q spends a bottle on co-op assistance. Hold R for at least 500 ms to reset. A 499 ms tap must do nothing.

| In air | Pose | With C or left Ctrl |
|---|---|---|
| J | One Legger | Superman |
| L | Cliff Hanger | No Hander |
| U | Double Can Can | Tabletop |
| O | Bar Hop | Signature with a full meter |

Use C while pedaling to avoid browser shortcuts. Release tricks before landing. For a rotation, press Space again in the air and add I/K for a front/back flip or J/L for a left/right spin. A key held from the ground retains its original action. Using Space first avoids starting a separate pose before the rotation. Chords sampled together resolve in either order. Steering cannot override an explicit rotation.

## Configuration and menus

F1 shows controls. Select a key and press a letter, digit, Shift or Space. Escape cancels. Duplicate and reserved keys are rejected. The guide and footer derive labels from [bindings](../../public/keyboard.js). Changing a shared attack key also changes its aerial action. Presets save independently per browser origin. Legacy preserves Shift for advanced poses, E for rotations, F for attack, immediate R and double-tap sprint. Both presets share the new menu behavior. Arrows, left Ctrl in PC mode and system shortcuts are fixed. M controls voice and P toggles filtering. Hold Tab for standings.

Escape opens the race menu. Solo stops simulation time and resumes without accumulating elapsed wall time. Restart keeps the course. In multiplayer, the server continues advancing and receives a neutral input. Only the player leaving should disconnect. Clearing input also cancels a charged jump. F1 during a race opens the guide over this menu. Close the guide then resume explicitly.

## Checks

Run `npm run validate` for [input boundaries](../../input-test.js) and [browser interaction](../../tests/integration/controls.js). Run `npm run validate -- --release` for [live rooms](../../rooms.js) and visual review. Compare a left/right attack with an identical coasting rider. Their lateral velocity must match and only the selected side may be targeted. Require the solo clock to be unchanged across 300 ms of pause and the online clock to advance over 200 ms with neutral input. Verify the online player can assist after resuming.
