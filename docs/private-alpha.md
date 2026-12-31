# Downhill Dynasty · 0.5.1 private rooms

## Access and boundaries

The default process binds to 127.0.0.1. Open http://127.0.0.1:4187 after npm start. Create a race or co-op, copy the link, then open it in a second browser profile on the same machine. On a hosted service the host enters a private key in a masked prompt. Guests need only the invitation. Keep both out of recordings, telemetry and tickets. The key permits creating rooms and must stay with trusted hosts.

Only the multiplayer session is private. Anyone with the service URL can load the client and solo game. Put the entire site behind an additional access gate if even the assets must be private. No accounts, persistent results, matchmaking, server migration. A dropped browser can reclaim its race seat for 15 seconds in the same tab. Invite links expire after ten minutes or on start. New guests cannot enter an ongoing race. The last departure closes the room after any seat reservations expire. A service restart ends every room.

## Staging procedure

1. Use a private repository with the contents of summit at its root. Keep source captures, secrets, logs and Review outside it. Use [the blueprint](../render.yaml) on a single Render web service. Use locked dependencies and Node 24. Record the deployment revision, runtime and region. Disable automatic deployment while a party is racing.
2. The service uses [RENDER_EXTERNAL_URL](https://render.com/docs/environment-variables) for its canonical origin. Set DYNASTY_ORIGIN to an exact HTTPS origin without a trailing slash only for a custom domain. The [blueprint](https://render.com/docs/blueprint-spec) generates DYNASTY_HOST_KEY. Keep it in the provider secret settings. The staging ceiling is four rooms. Use only a single instance. Never set DYNASTY_TEST_SERVER on a deployed service.
3. Check /live and /ready, the served application bytes and WebSocket upgrade on the same hostname. Test a cold first request and a warm reload. A [free instance](https://render.com/docs/free) can sleep. Do not send invitations until the service is ready. Ensure denied origins, stale clients, missing keys and invalid codes fail.
4. Use separate networks and browsers. Create a two-player team and a full four-player race. Repeat on each length. Record actual load and join times, steering response, targeted warnings and burst on both screens. Verify arming, start permission, pause, help, leader departure, uninterrupted surviving controls, result, rematch, refusal of late arrivals and a clean new room after disconnection. Include a slow reader, background tab and a forced link interruption. Record timestamps and redacted results. Never use a room identifier as a log key.
5. If any private access check fails, stop invitations and suspend staging. For a suspected leak rotate the host key and restart to invalidate invitations. For a broken build restore the last tested private artifact, verify the origin and secret settings again and repeat the two-network test before admitting new sessions.

## Reproducible checks

Run from summit with Node 24 and the validation prerequisites. The TLS harness also needs OpenSSL. Its temporary certificate is accepted only in isolated test browser contexts.

```sh
node tests/multiplayer/alpha.js
node docs/validation/alpha-lifecycle.mjs
# The supplemental lifecycle script uses Node 24.
node docs/validation/alpha-browser.mjs
node docs/validation/alpha-matrix.mjs
node docs/validation/alpha-delay.mjs
npm run validate
npm run validate -- --release
```

- H01 and H06 exercise origin, version, room creation permission, two-room test capacity, malformed actions, invalid joins, room isolation, in-progress rejection and generation changes. The browser test terminates HTTPS/WSS locally, creates through the actual dialog, uses the fragment invite, checks guest controls and leaves.
- H02 and H03 exercise both modes × both distances × 2, 3 and 4 seats. The matrix overrides room capacity to 12 in a disposable process. Compare at least 500 common server timestamps per configuration, require identical results and a fresh countdown. Test 1199, 1200 and 1201 simulation ticks across the team finish window. Run existing handover, rescue, completion and browser suites as well.
- H05 measures server acknowledgment from a timed client send, and inter-snapshot gaps. The proxy delays both directions with ordered jitter. Its three-second pause starts after allowing already scheduled bytes to drain. These results exclude display latency, actual packet loss and Internet routing. Do not claim the hosted gate until external evidence is attached.
- [Candidate review](validation/release-checklist.md) is mandatory on every build. The separate scripts and deployment YAML are outside the existing game fingerprint. Archive them alongside the matching manifest.

## Local evidence · 5c24313cc059

Build verified on the staging copy and the working tree. This milestone is local only. Hosting and independent network tests have been deferred at the owner's request.

| Gate | Local evidence | Scope limit |
|---|---|---|
| H01 | [Two isolated browser contexts over HTTPS and WSS](../../Review/validation/alpha/final-tls.log) created a private room, copied a guest link, confirmed host-only start and continued after departure. [Lifecycle](../../Review/validation/alpha/lifecycle.log) checked a usable and expired link plus last disconnect | Disposable certificate, loopback only |
| H02 | [12 combinations](../../Review/validation/alpha/final-matrix.log) produced 21,814 common samples across the two race lengths, two modes and three party sizes. Each reached finish and rematch. The 1199, 1200 and 1201 tick boundary checks passed | Common timestamp comparisons require the same event sequence, team bonus, position, speed, stock, points, finish and settlement |
| H03 | [Handover](../../Review/validation/2026-12-31T09-28-57.332Z/handover.json) and [browser rooms](../../Review/validation/2026-12-31T09-28-57.332Z/rooms.log) cover live leader loss, preservation of surviving slots, rematch reset, online pause and team rescue | No reconnect or server replacement |
| H05 | [Delay test](../../Review/validation/alpha/delay2.log) delivered 100 timed input changes per profile. At 40, 120 and 250 ms configured round trip the p95 acknowledgment was 95, 183 and 360 ms. Snapshot gap p95 was 60, 73 and 100 ms. All recovered after a 3 s pause | Ordered local proxy. No physical input-to-display latency, packet loss, or independent ISP measurement |
| H06 | [Admission suite](../../Review/validation/2026-12-31T09-28-57.332Z/core.log) covers wrong origin, wrong protocol, omitted key, unknown, full and active rooms, room isolation, capacity, malformed input, guest start and old input generations | Limited to the controlled scenarios. No public security or capacity certification |

**Regression history.** A [batched press and release](../../Review/validation/alpha/burst-before.log) formerly left all three bottles. The server now consumes the rescue press and the release in separate steps. The test requires exactly two bottles, one burst and acknowledgment of the release. The first delay run incorrectly assumed the network was empty immediately on interruption. The current test allows already scheduled packets to arrive, checks that the stream then stops, and verifies state catches up on resumption.
