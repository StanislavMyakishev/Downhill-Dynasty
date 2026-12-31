# Downhill Dynasty engineering rules

Work from this directory. Read [gameplay principles](docs/principles/gameplay.md) and the affected system guides before touching gameplay. Check the linked cases and the latest run. A recorded pass refers to a particular build.

1. State the player's goal, the rule that must hold, its source, and the measurable effect of this change. Preserve original art and intentional choices. Flag conflicting evidence rather than silently retuning a rule.
2. Reproduce the problem with fixed inputs before a fix. For new behavior, specify its success path, boundary and failure case. Check that the relevant event actually happens. Keep at least one check that would fail on the old behavior.
3. Edit the owner of the behavior. Change simulation logic in `sim.ts` and regenerate `public/sim.js` with `npm run build`. Keep diagnostic hooks in the tests. Protect concurrent changes and existing evidence. Keep private captures and reference media outside `public/`.
4. Update the rule, case catalog and tests together. Preserve stable case IDs. Run `npm run validate` for every gameplay change plus the affected suites. Run the release workflow if a change touches areas specific to that workflow. Record blocked checks separately.
5. For every release candidate follow [release review](docs/validation/release-checklist.md). Run all suites on one identified build, review the recordings and record specific observations. A candidate with stale evidence, a missing required check or an unresolved rule violation is not ready.

For setup, reruns and report generation see [validation](docs/validation/README.md). Never change an expected value merely to make a failing test pass.
