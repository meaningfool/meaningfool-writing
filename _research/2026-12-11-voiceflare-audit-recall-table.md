# VoiceFlare audit baseline vs. permanent automated checks (final scope)

Baseline snapshot: `meaningfool/voiceflare` at `main@03e6382` (`docs/research/testing-strategy-audit-2026-12-07.md`, filed for `#32`).

Final scope decisions applied:
- Includes only correctness and hygiene findings listed as remaining live on `main` at `03e6382`.
- Excludes pre-audit PR `#28` and PR `#29` fixes.
- Excludes net-new discoveries from the dropped Stryker spike (`#37` / Draft PR `#46`: 6 net-new `checks.ts` gaps and 6 net-new `worker/runtime-core/lifecycle/` paths).
- Excludes the 2 CI-speed / guardrail-performance items (`#26` `check-typescript-foundation.ts` double lint and `#35` 30-second harness wait) from both sides.
- Places the 3 baseline live-voice judge holes (`#30`) under **Behavioral & runner tests** because PR `#54` added permanent regression unit tests in `tests/voice/checks.test.ts` for those defects.
- Each finding lands in exactly one primary bucket (zero double-counting).

## Summary by bucket (33 problem classes, 665 instances)

| Outcome bucket | Problem classes | Share of classes | Actual instances / violations | Share of instances |
|---|---:|---:|---:|---:|
| **Static linting** (`Oxlint` + `pnpm effect:check`) | 12 | 36.4% | **225 frozen violations** (`126` test doubles, `19` `node:assert`, `14` weak negative assertions, `14` Lab Effect crossings, `12` conditional expects, `11` retired-shim imports, `7` raised timeouts, `5` `stdin.contents` sites / `7` inline JS strings, `5` helper-hidden assertions, `4` unawaited async expects, `3` `URL.pathname` paths, `2` platform binding casts, `1` fixed sleep, `1` `no-unused-vars`, `1` unsignaled poll; `207` burned to `0`, `18` `node:assert` files deferred) | 33.8% |
| **Dead-code & config checks** (`pnpm knip:check` + `pnpm architecture:check`) | 5 | 15.2% | **387 frozen items** (`368` Knip entries at PR `#41` [`366` at Checkpoint `#1`], `7` exported type proofs, `5` stale tsconfig/allowlist paths, `7` test files in prod tsconfigs; Knip burned to `0`) | 58.2% |
| **Behavioral & runner tests** (`checks.test.ts`, `vite.config.ts`, `lab-smoke.pw.ts`, `runtime-core-lint.test.ts`) | 4 | 12.1% | **27 test & runner gaps** (`3` baseline live-voice judge holes with regression tests, `20` core fence restricted properties, `3` Playwright E2E blind spots, `1` Vitest suite config isolating `66` Node tests + strict defaults + global `shuffle`) | 4.1% |
| **Property-based & type checks** (`histories.testing.ts`, `histories.typecheck.ts`, `histories.test.ts`) | 3 | 9.1% | **11 coverage & invariant gaps** (`4` unreachable `RealtimeRaw["type"]` union variants of 24, `1` missing interruption mode `allowed` + `3` spontaneous provider-cut paths, `3` missing invariant predicates) | 1.7% |
| **Subtotal: automated checks** | **24** | **72.7%** | **650 instances** | **97.7%** |
| **Left unchecked** (fixed by hand; isolated one-off/two-off spots) | 9 | 27.3% | **15 isolated spots** (`1` unread `finalTurnFlush` field, `2` unreachable `beginEnding` branches + `1` always-null `pendingTerminal` field, `1` dead `createLabRun` store method, `1` hidden `<select>` DOM mirror, `2` dead `liquidjs` `esbuild` lines, `2` legacy fake-scaffolding spots, `1` `InterviewLab` singleton module, `2` unrestored `Object.defineProperty` sites, `2` JSON-stripped prototype tests) | 2.3% |
| **Total** | **33** | **100.0%** | **665 instances** | **100.0%** |

## Full itemized audit table (33 findings included; 2 perf items excluded)

| # | Class | Distinct audit finding (`main@03e6382`) | Permanent check / PR (or why unchecked) | Bucket | Raw count at baseline |
|---:|:---:|---|---|---|---|
| 1 | 1 | Dead files, unused exports/deps, over-exported internals | PR `#41`: `pnpm knip:check` (burned to `0` in PR `#60`) | Dead-code & config | **297 Knip entries** (`55` unused + `242` own-file-only; `295` at CP `#1`) |
| 2 | 1 | Test-only production exports ("zombie exports") | PR `#41`: `pnpm knip:check` (`knip --production`, burned to `0` in PRs `#55`–`#60`) | Dead-code & config | **71 Knip entries** (`36` exports + `35` types; `#1`+`#2` = `368` at PR `#41`, `366` at CP `#1`) |
| 3 | 1 | Exported compile-time type proofs dodging `no-unused-vars` | PR `#41`: `pnpm knip:check` + converted to `void (true satisfies Same<...>)` | Dead-code & config | **7 exported proofs** across 5 files |
| 4 | 1 | Unread cross-worker field (`finalTurnFlush`) | None (0 Knip / 0 Oxlint hits; deleted by hand in PR `#58`) | Left unchecked | **1 dead contract field** |
| 5 | 1 | Unreachable `beginEnding` branches & always-null `pendingTerminal` | None (0 Knip / 0 Oxlint hits; fixed in PR `#58`; graceful ending later restored as public API in PR `#85`) | Left unchecked | **3 spots** (`2` unreachable branches + `1` always-null field) |
| 6 | 1 | Unused object-literal store method (`createLabRun`) | None (Knip flagged its helper types, not the unused method property; deleted in PR `#56`) | Left unchecked | **1 unused method** |
| 7 | 1 | Stale `tsconfig` and allowlist paths | PR `#41`: `pnpm architecture:check` path existence check | Dead-code & config | **5 stale paths** |
| 8 | 1 | Production `tsconfig`s resolving test support files | PR `#41`: `pnpm architecture:check` prod TS program test check | Dead-code & config | **7 test files** (`5` excluded, `2` stand-in allowlisted) |
| 9 | 2 | Retired HTTP-to-RPC test shim (`runtimeRoutes.ts` + bindings) | PR `#42`: Oxlint `no-restricted-imports` quarantine (burned to `0` in PR `#55`) | Static linting | **11 quarantined imports** across 9 modules (407-line shim) |
| 10 | 2 | Hidden `<select aria-hidden>` production DOM mirror (`LabSelectField.tsx`) | None (DOM-AST rules skipped; Jev missed & dropped; removed by hand in PR `#56`) | Left unchecked | **1 hidden mirror component** |
| 11 | 2 | Dead `liquidjs` alias & `.liquid` loader in `platformBuild.ts` | None (not in `package.json`; removed by hand in PR `#55`) | Left unchecked | **2 dead `esbuild` lines** |
| 12 | 2 | Hand-rolled `standInRun` fake & obsolete `next_question` fake design | None (Jev caught `standInRun` then dropped; fixed by hand in PRs `#57`, `#82`) | Left unchecked | **2 legacy fake-scaffolding spots** |
| 13 | 3 | Hidden untyped JS inside `esbuild` `stdin.contents` strings | PR `#42`: Oxlint `test-policy/no-inline-bundle-source` (burned to `0` in PR `#55`) | Static linting | **5 frozen sites** (`7` inline JS strings across 4 files) |
| 14 | 3 | Ad-hoc fake platform binding casts (`as DurableObjectState`, `D1`) | PR `#42`: Oxlint `test-policy/no-platform-binding-cast` (burned to `0` in PR `#57`) | Static linting | **2 hits** in 2 files |
| 15 | 3 | Fixed real-time sleeps and timer waits | PR `#42`: Oxlint `landmines/no-fixed-sleep` (burned to `0` in PRs `#55`, `#56`) | Static linting | **1 frozen hit** (`4` audit sites total; rule missed 2 helper sleeps + 1 `AbortSignal.timeout`) |
| 16 | 3 | Conditional assertions (`expect` inside branches) | PR `#42`: Oxlint `landmines/no-conditional-expect` (burned to `0` in PRs `#56`–`#58`) | Static linting | **12 hits** across 6 files |
| 17 | 3 | Mixed assertion libraries (`node:assert/strict` alongside Vitest) | PR `#42`: Oxlint `no-restricted-imports` quarantine (`0` new files allowed) | Static linting | **19 files / 19 imports** (`1` converted, `18` legacy files deferred) |
| 18 | 3 | Omitted `vitest` plugin & unpoliced test doubles / polls / flake masking | PR `#42`: Oxlint `vitest` + `@interfere/landmines` + `no-test-retries` (burned to `0` in PRs `#54`–`#58`) | Static linting | **143 hits** across 16 files (`126` test doubles, `7` timeouts, `5` expect-expect, `4` unawaited, `1` poll) |
| 19 | 3 | `no-unused-vars` set to `"warn"` instead of `"error"` | PR `#41`: Oxlint `"no-unused-vars": "error"` (burned to `0` in PR `#60`) | Static linting | **1 hit** in 1 file |
| 20 | 3 | Prod-to-test import ban scoped only to `worker/runtime-core/**` | PR `#41`: Oxlint repo-wide `no-restricted-imports` test-code ban | Static linting | **0 unapproved hits** (1 build-gated exception) |
| 21 | 3 | Module-level singleton state & no `unmount()` in `InterviewLab.ts` | None (not covered by `runtime-core` rule; `shuffle` passed 7/7 seeds; fixed in PR `#56`) | Left unchecked | **1 singleton UI module** |
| 22 | 3 | Unrestored `Object.defineProperty(navigator, "mediaDevices")` mutations | None (not caught by `no-test-doubles` or `unstubGlobals`; fixed via DI in PR `#58`) | Left unchecked | **2 unrestored sites** |
| 23 | 3 | Vitest defaults (`restoreMocks`, `unstubGlobals`, DOM/Node split, `shuffle`) | PR `#44` & PR `#60`: `vite.config.ts` strict defaults, project split, global `shuffle` | Behavioral & runner tests | **1 suite config** (`66` Node tests isolated from DOM setup) |
| 24 | 3 | `check-effect-diagnostics.ts` scope bug missing Lab Worker `Date.now` & crossings | PR `#44`: fixed `pnpm effect:check` scope + `effectFreezes` ratchet (burned to `0` in PR `#57`) | Static linting | **14 hits** across 6 Lab Worker files |
| 25 | 3 | `runtime-core-lint.test.ts` omitted `no-restricted-properties` | PR `#44`: positive & negative fence tests for all 20 banned properties | Behavioral & runner tests | **20 untested restricted properties** |
| 26 | 3 | *(Excluded — perf)* `check-typescript-foundation.ts` repo-root temp dir & double full-repo lint | Fixed in PR `#44` (saved 6.2 s wall-clock) | *Excluded* | *1 perf defect* |
| 27 | 3 | Non-portable `new URL(...).pathname` file paths | PR `#42`: Oxlint `test-policy/no-url-pathname-path` (burned to `0` in PR `#54`) | Static linting | **3 hits** in 3 files |
| 28 | 4 | Broken prototype tests stripped by `JSON.stringify` / `Response.json` | None (Jev caught 1 of 2 then dropped; fixed by hand in PRs `#56`, `#57`) | Left unchecked | **2 broken tests** |
| 29 | 4 | Weak negative assertions (`.not.toEqual([])`, `?.phase !== "live"`) | PR `#42`: Oxlint `test-policy/no-weak-negative-assertion` (burned to `0` in PRs `#54`, `#56`, `#59`) | Static linting | **14 hits** across 4 files |
| 30 | 4 | Live voice judge false-pass holes (`judgeTimeLimit`, `judgeStop`, `judgeMicrophoneOff`) | PR `#54`: fixed and guarded by regression unit tests in `tests/voice/checks.test.ts` (specific regression tests, not a general lint rule) | Behavioral & runner tests | **3 false-pass judge holes** |
| 31 | 4 | Playwright smoke test blind spots (`pageerror`/`console.error`, unwaited click, blank editor) | PR `#44` (generalized in PR `#68`): auto-fixture failing on browser errors + readiness/content checks | Behavioral & runner tests | **3 E2E blind spots** |
| 32 | 5 | 4 unreachable `RealtimeRaw["type"]` union variants in property-based oracle | PR `#43`: compile-time `RealtimeCoverage` (`tsc -b`) + runtime 0-count check in `histories.test.ts` | Property-based & type | **4 unreachable union variants** (of 24) |
| 33 | 5 | Missing `interruption: "allowed"` pairing & spontaneous WebRTC provider cuts | PR `#43`: added pairing & generators + enforced non-zero in `histories.test.ts` | Property-based & type | **4 scenario gaps** (`1` mode + `3` cut paths) |
| 34 | 5 | Missing Invariant 8 & closing-settlement predicates | PR `#43`: added 3 permanent property-based invariant predicates (fenced in PR `#82`) | Property-based & type | **3 missing invariant predicates** |
| 35 | 5 | *(Excluded — perf)* 30-second real-time wait in `stack/system.harness.test.ts` | Fixed via build constant in PR `#59` (saved ~28 s per `pnpm check`) | *Excluded* | *1 CI-speed wait* |
