# Remaining decisions and checks

Run `2026-12-31T11-07-33.737Z` · release review complete · build `d2fe6b6d69e3`

P1 affects control, score or race outcomes. P2 covers presentation and broader scope. New features require a design decision.

## Feature differences

- **[IN04 Power slide](reference.md#in04) · P1** Brake changes steering but no dedicated slide input. Reference offers a dedicated slide. Measure turn radius and speed before defining equivalence.
- **[TR04 Superstyle](reference.md#tr04) · P1** Shift selects another local pose. Scoring equivalence unknown. Reference supports styling after entry. Review animation and whether the award is replaced or added.
- **[TR05 Wheel balance](reference.md#tr05) · P1** No distinct manual or stoppie state found. Reference allows front and rear wheel balance actions.
- **[RC02 Black Diamond](reference.md#rc02) · P1** Local 435 m gate awards distance crossing. No equivalent trail classification found. Reference marks difficult sections and pays route bonuses.
- **[RC04 Race formats](reference.md#rc04) · P1** Local short and long descents share one track system. Distinguish time, place and objective completion by format.
- **[RC05 Time trial and training](reference.md#rc05) · P1** No dedicated training or record trial found. Separate lesson completion and stored targets from normal racing.
- **[RC06 Arena and slalom](reference.md#rc06) · P1** Online race and coop do not supply these formats. Each requires separate scoring or gate rules.
- **[RD02 Banked turns](reference.md#rd02) · P2** Local fork speed advantage is independent of bank technique. Reference rewards a successful high bank with feedback. Separate slope and drafting effects.
- **[PK03 Pickup editor](reference.md#pk03) · P2** Local locations are procedural. Reference supports optional custom layouts and storage.
- **[PR01 Campaign](reference.md#pr01) · P2** No local campaign state. Reference progression depends on event and place, with a 24-event combined path.
- **[PR02 Shop and riders](reference.md#pr02) · P2** No persistent local equipment or rider economy. Cash, equipment, handling and eligibility should remain consistent after reload.
- **[PR03 Arcade and tournament](reference.md#pr03) · P2** Rematches start a fresh local race. Original supports a 13-event arcade path and unlockable custom competition.
- **[VI04 View options](reference.md#vi04) · P2** No matching camera switch or shared display mode found. Reference offers view switching and local split orientation.
- **[UI02 Pause and settings](reference.md#ui02) · P2** Local Escape leaves. No equivalent pause workflow found. Reference offers pause options and trick history.

## Evidence still needed

- **[IN03 Stick response](reference.md#in03) · P1** Local steering is digital beyond the dead zone. Physical pad untested. Check for neutral drift and reliable reversal. Compare small and full steering.
- **[VI01 Field and shadow treatment](reference.md#vi01) · P2** Gate and moving rider captures available. Filter toggle needs live comparison. Readability and contact cues survive scaling. Keep stylistic differences separate.
- **[VI05 Live frame pacing](reference.md#vi05) · P2** Software browser timings excluded from hardware claims. Report median and tail latency alongside hardware and resolution. Inspect dropped inputs.
