# Article and X post brief: upgrading the verification loop

Date: 2026-12-09. Status: research and narrative brief for drafting (unpublished).

## 1. Intent and deliverables

- **Tone and genre:** Learn in public. First-person reflection on where my understanding of testing and verification stands after upgrading the verification loop on a real project (VoiceFlare). Honest about trade-offs and about what I only learned during this process.
- **Keep it simple and portable:** Use established software-engineering vocabulary. Avoid internal VoiceFlare jargon (no internal `Layer 1 / 2 / 3` labels, no "keyless", no GitHub issue numbers, no internal file paths or script names like `pnpm check` or `effectFreezes` in the reader-facing text).
- **Planned outputs (to draft next):**
  1. Blog article draft in `_draft/` (target: `meaningfool.net`, topic: `"ai-agents"`).
  2. Long-form X post (EN) in `_draft/` following the pattern in `_draft/ask-for-knobs-posts.md` (no links in the main post; links go in a reply).
  3. Visual diagram already generated and saved at `images/verification-stack.png` (embed in the article as `![The verification stack: two tracks of automated checks, plus two transversal techniques](../images/verification-stack.png)` and attach to the X post).

## 2. Hook and title direction

- **Working title pattern:** `Living my best poteto life: <subtitle>`
- **Subtitle candidates (to finalize when drafting):**
  - `Living my best poteto life: gardening my codebase`
  - `Living my best poteto life: pushing agent judgment into determinism`
  - `Living my best poteto life: letting my codebase govern itself`
  - `Living my best poteto life: upgrading my verification loop`
  - `Living my best poteto life: learning the verification stack`

### Verified `@poteto` (Lauren Tan) references

Lauren Tan (`@poteto`) works on Grok Bot at SpaceXSI (formerly Cursor and Meta's React Compiler) and maintains the open-source `pstack` plugin (`cursor/plugins/pstack`).

- **AI Engineer CODE talk (Nov 2026):** *"All Code Is Slop (Except Mine)"* (`https://www.youtube.com/watch?v=O_zcc6Xl12g`).
  - **Codebase gardening:** *"Your codebase is kind of like a garden... any workarounds, anti-patterns, deprecated code, tech debt, it's now likely to be just copied by the next agent... like weeds or pests growing in your garden."*
  - **Rule first, clean up second:** *"Start with a lint rule to prevent new occurrences of anti-patterns and then clean up those old patterns as well."*
  - **Golden age of verification:** *"None of these things here are new or novel techniques... ones that might have been prohibitively expensive to use before as they were hard to understand or write or maintain. But agents drastically cut this cost down. And really, we are entering a golden age of software testing and verification."*
- **Dec 7, 2026 X post** (`https://x.com/poteto/status/2130046873268334977`):
  - *"Most of these techniques push agent judgment into determinism, leading to more predictable results, and much more token efficiency as your codebase governs itself."*
- **Dec 8, 2026 X reply** (`https://x.com/poteto/status/2130190356708737172`):
  - *"Some practices like property based testing, fuzzing, formal verification used to be much more expensive to invest in as they took a lot of time to write and gain expertise in."*
- **`pstack` principles (`cursor/plugins/pstack`, `skills/correct/SKILL.md` and `docs/guide/06-verify-and-ship.md`):**
  - Escalation order for recurring mistakes: architecture first, then types, then a lint whose error names the fix, then a test, and docs/prose rules last. Prove each check fails on a real past mistake.

## 3. Narrative arc (5 beats)

1. **Hook (`@poteto` + living my best poteto life):** Connect to Lauren Tan's recent talk and posts on codebase gardening and pushing agent judgment into determinism.
2. **Trigger (VoiceFlare after a major simplification):** Right after a big architectural cleanup on VoiceFlare, I ran an audit of the codebase and tests, expecting leftover cruft ("weeds" from the old design) to have accumulated.
3. **Old loop vs. new 4-step loop:**
   - **Before:** (1) run an audit, (2) send agents to fix the findings.
   - **This time:**
     1. **Audit, do not fix.** Record every recurring problem without patching it yet.
     2. **Install detectors and measure recall against the audit.** Treat the audit list as an eval set to see how much new automated checks catch, keeping what pulls its weight and dropping what does not.
     3. **Freeze existing debt with ratchets.** Turn the winning rules on immediately as errors for new code while locking every pre-existing violation at its exact count so debt can only go down.
     4. **Burn the ratchets down to zero.** Work through the frozen counts until the rules pass across the whole codebase.
4. **Two design principles that made the loop work:**
   - **Listen to your tests (refactor before patching tests):** When a test needs monkey patching (mutating globals or built-ins at runtime), heavy mocks, fixed sleeps, or workarounds, treat that friction as feedback about the production code's structure first, not a test trick to add. *(Industry roots: "listen to the tests" from Steve Freeman and Nat Pryce, Growing Object-Oriented Software, Guided by Tests; "seams" from Michael Feathers, Working Effectively with Legacy Code.)*
   - **Push down the stack:** Refactoring production code (cleaner structure, clearer boundaries, tighter types) does more than simplify tests. Where you felt tempted to reach for a fuzzy semantic check or a brittle test because static checks could not catch the problem, reshaping the code often lets plain type checking or static analysis enforce it mechanically.
5. **Updating my mental map of the verification stack (learn in public):** Applying those principles requires knowing what tools actually exist in the stack. Working through this with Gemini 4 Neon, I expanded my own map beyond classic unit, integration, and end-to-end tests to understand **property-based testing** (which I knew little about before), **mutation testing** (Stryker), and **semantic linting** (decision models in Oxlint), and learned first-hand where each sits and what the trade-offs look like.

## 4. The verification map (two tracks + test audit)

Do not force everything onto one vertical ladder, and do not mix architectural design choices into the automated checks list. Architecture and clean seams live upstream (Beat 4: refactoring); the map below lists only automated checks.

### Track 1: Code analysis (inspecting code without running it)
*Ordered from mechanical/deterministic to judgment-based:*

1. **Type checking:** Compiler-enforced guarantees on shapes and valid states.
2. **Static analysis (linting and dead-code checks):**
   - **Linting:** AST rules, import-boundary rules, and lint rules on test files themselves (for example, banning mocks/test doubles, fixed sleeps, conditional assertions, weak negative assertions, and test retries via Oxlint's `vitest` plugin, `@interfere/landmines`, and a small custom plugin).
   - **Dead-code checks:** Whole-codebase dependency-graph analysis (Knip) catching unused files, unused dependencies, and production exports kept alive only by tests.
3. **Semantic linting:** AI decision-model checks on source code for judgment calls static rules cannot express (such as "does this test mirror the implementation?").

### Track 2: Behavioral testing (running the code)
*Ordered by scope, from isolated/fast to full-system/realistic:*

1. **Unit tests:** Testing an isolated function or module.
2. **Integration tests:** Multiple real modules or services wired together without mocking the middle.
3. **End-to-end (E2E) tests:** Running the full application like a real user (browser automation, and for an AI/voice app, live calls against real external providers).

### Transversal techniques (cutting across Track 2)

- **Property-based testing** (e.g., QuickCheck, Hypothesis, `fast-check`, or Effect's `Arbitrary`): Not a scope level of its own (neither Mike Cohn's Test Pyramid nor Kent C. Dodds' Testing Trophy lists it as a layer), but an **input strategy** (generated random inputs and event sequences checked against universal invariants, rather than hand-written examples). It can apply at unit, integration, or even UI/E2E scope, though it shows up most often at unit and in-memory integration scope because running hundreds of iterations requires speed. *(Highlight this explicitly as a major addition to the author's mental map.)*
- **Mutation testing (Stryker):** Mutates production code (flipping operators, dropping guards) and runs your behavioral tests to see whether they catch the injected bugs ("tests the tests"). Not a static check and not a scope layer of its own; it audits the strength of Track 2.

### Strategic direction across the map

- **Refactor to push problems down and left:** When behavioral tests get messy or a check feels like it needs semantic linting, look for a structural change in production code that lets type checking or static analysis catch it mechanically instead.

## 5. Verified facts and optional low-context examples

Use these selectively and keep them plain. No invented numbers.

### Benchmark results (step 2: measuring detectors against the audit)
- **Semantic linting (`oxlint-plugin-jev`):** Benchmarked twice (with cache cleared) on a fixed 13-file corpus of known-bad and known-good files across 5 plain-English rules. Fast (2.5 s projected for a 5-file PR) and consistent (0% drift between runs), with 11.1% false positives, **but only 40% recall (2 of 5)** on the audit defects that static analysis missed. Lowering the confidence cutoff to 0.5 raised recall to 60% while pushing false positives to 50%. Found nothing beyond the manual audit. **Verdict: dropped.** *(Also reviewed `crosshatch/traits` from the Effect community and skipped it due to ~90% overlap.)*
- **Mutation testing (scoped `Stryker`):** Scoped to two critical modules (the live-voice test judge and the core lifecycle logic). Too slow (441 s capped, 644 s uncapped vs. a 180 s budget) and noisy (51.6% equivalent or non-behavioral mutants, mostly altering error message text rather than verdicts), with tooling friction around TypeScript 7 and pnpm. **Verdict: dropped as a permanent tool.** The twist: that single benchmark run still caught all 3 known false-pass holes in the voice test judge **plus 6 net-new false-pass bugs and 6 untested lifecycle paths**, all of which were fixed during burn-down.

### Burn-down outcomes
- Burned every active ratchet down to 0: 366 dead-code/unused-export entries (Knip), 126 banned test-double violations, 14 weak negative assertions, 4 unawaited async assertions, 7 inline untyped JS test harness strings, and a retired 407-line test compatibility shim.
- Turned on randomized test order (`shuffle`) globally once shared-state leaks were fixed.
- Left 18 legacy `node:assert` files explicitly quarantined (frozen so no new ones can enter).

### Low-context examples (pick 1 to 3 at most)
- **Production seam smell behind banned mocks:** 96 of the 126 test-double violations (76%) came from browser code reaching directly into globals (like `navigator.mediaDevices` and WebRTC globals) or holding module-level singletons with no teardown. One UI component even rendered a hidden `<select aria-hidden="true">` in production markup purely so unit tests could drive it, while E2E tests already drove the real control.
- **Broken test that could never fail:** A unit test built an object with `__proto__` to prove a decoder ignored inherited prototype properties, then passed it through `JSON.stringify`, which stripped `__proto__` before the decoder ever ran.
- **Weak negative assertion:** `expect(run?.phase).not.toBe("live")` passed even when the server errored, because the helper swallowed errors and returned `undefined`, and `undefined !== "live"`.

### Optional caveats (only include if they fit the length and tone)
- **Dead-code false positive on library boundaries:** Knip flagged a graceful-ending hook as dead code because VoiceFlare's local UI never called it, so it got deleted during burn-down. A day later, preparing to port VoiceFlare into a downstream app (EventPulse), it turned out that downstream clients depended on it. It was restored and declared in an explicit public-contract entry point so Knip treats it as public API.
- **Zero ratchets is not zero bugs:** A fresh review after all ratchets hit 0 still caught a subtle edge case the property-based tests missed because the oracle did not yet assert that specific property.

## 6. Guardrails for the drafting agent

- Follow the `unslop` skill strictly (no em dashes, no AI filler vocabulary, active voice, concrete facts, varied sentence rhythm, straight quotes, sentence-case headings).
- Keep the article concise and readable (look at `articles/2026-11-16-ask-for-knobs.md` and `articles/2025-12-24-compounding_dev_process.md` for voice and pacing).
- Keep internal source links out of the published prose. If you need to verify any detail, the sources are:
  - Archived T3 thread: `8c301b44-7516-4685-bd89-d06fb7988f50` ("Improve Testing Strategy and Practices")
  - GitHub `meaningfool/voiceflare`: `docs/research/testing-strategy-audit-2026-12-07.md`, `docs/operations/testing-policy.md`, `docs/operations/verification.md`, issues `#30`, `#36`, `#37`, `#38`, `#39`, `#84`, and closed Draft PRs `#45` and `#46`.
