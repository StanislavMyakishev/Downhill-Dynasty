# Downhill Dynasty · Verification results

Milestone 2 evidence (local evidence) · visual decisions (local evidence) · release verification (local evidence) · [coverage](coverage.md) · [backlog](backlog.md)

The [Milestone 1 report](results-m1.md) preserves the three earlier repairs, measured riding and attack timing and the original review. See [us1](results-us1.md) for the initial research and the earlier keyboard and weapon HUD fixes. Current checks cover the project's own gameplay rules. The 64 case families include gaps and partially tested areas.

## Milestone 2 · Multiplayer and AI

Candidate `2026-12-29T01-38-34.234Z` uses Node 24.18.0. Its fingerprint is `602cae3954775b3fb74798187b5e25741ad9a1a80d4e9edd83d38a5e8c190d08`. The [multiplayer rules](../principles/multiplayer.md) define the conditions, exceptions and repeatable fixtures.

All nine development groups (local evidence) and 14 release groups passed. The silent review reel (local evidence) contains 671 frames across 14 scenarios at 12 fps. All 623 shared frames matched the Milestone 1 captures byte for byte. The two passing sequences added 48 frames. No sampled rider point was hidden. The forward probe flagged 14 samples near the wall and raised routes. The review notes identify the actual visible lanes. Five additional checks (local evidence) rejected missing decisions, incomplete footage and a mismatched recovery image.

### Handover and rematches

The old server treated a start request as an input. An early request (local evidence) cleared held pedal input in both modes. A valid rematch (local evidence) carried the guest's old input into the new race. The server now updates controls on explicit input and clears every participant's mask when starting a race. The HUD uses the server's readiness decision so a departed rider cannot hide an available rematch.

In the live checkpoint record (local evidence), each room lost the creator before the start and the next host during the race. At 0.567 seconds, rider 1 hosted, rider 2 remained a guest and rider 0 coasted. An early request preserved masks 0, 4, 4. Both remaining clients agreed on the complete game state at each sampled checkpoint. The new host could restart after settlement. At 0.150 seconds into both rematches the new masks were 0, 0. The independent four-client suite (local evidence) covers race and co-op at 750 and 2400 m.

### Team assistance

An unassisted reset took 81 steps. Q brought the teammate back in one or two steps depending on rider order. A held key and a new press without ammunition spent nothing further. The race control took 81 steps. In the network run, reset occurred at 0.600 seconds. The burst and recovery events followed at 0.633 seconds. Both clients observed the recovered rider by 0.667 seconds.

The old HUD offered no visible confirmation (local evidence) for the shared burst. The new message is visible to both players. See the browser log (local evidence) and receiving player's screen (local evidence). Incoming attacks retain priority.

### Passing and fork behavior

| Approach | Pass step | Close samples | Closest lateral gap while alongside |
|---|---:|---:|---:|
| Right, open | 23 | 0 | 9.76 m |
| Right, blocked | 23 | 7 | 0.60 m |
| Left, open | 23 | 0 | 10.56 m |
| Left, blocked | 22 | 5 | 0.19 m |

All nine opponents finished both lengths. In both centered runs bot 1 fell near 564 m, and bot 3 fell near 534 and 564 m. Each continued. No bot repeated a fall at the same obstacle. The largest ordinary lateral step measured in the fork was 0.191 m. The mirrored runs reproduced exactly. The evidence supports forward progress through a slower rider. The close spacing is a useful target for future avoidance work. No AI difficulty or steering values were changed.

### What these checks establish

The negative controls detect a missing rescue, a forced wrong branch and a mismatch of one remote bottle, alongside all nine prior challenges. The Milestone 1 review was rejected against this build. Retain both manifests and repeat [the release checklist](release-checklist.md) for each replacement.

The network runs use local WebSocket connections. They cannot establish behavior under wide-area latency, packet loss or reconnection. Browser rendering uses software graphics. Visual decisions are based on captured sequences and automated playback checks, with no physical gamepad or hardware performance certification. No controlled US retail-disc run was available. No deployment was performed.
