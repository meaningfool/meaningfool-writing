# Research notes on evergreen skills, coupling, and concept grounding

Date 2026-12-24. Research archive for future articles and X posts. Off the live site, public on GitHub.

## Tool pointer, glossary, and study limits

The audit tool from this work lives in [meaningfool/skills/skills/skill-mri](https://github.com/meaningfool/skills/tree/main/skills/skill-mri), merged in PR #48 at commit `903423f`. Do not copy its `P / C / F` rules, grounding checklist, Tarjan cycle math, HTML layout spec, or `evals.json` schema into writing briefs. This file holds everything outside that manual, including core theses, analogies, verified figures, refuted hypotheses, open tensions, standalone X post seeds, and fixes for my earlier draft.

### Four terms used below

- **Conceptual share, `C / (C + P)`.** Percentage of stripped UTF-8 body characters classified as conceptual rather than procedural, with pure format text `F` set aside.
- **ArtMax ECS.** Artifact-inclusive maximum Effective Coupled Size in raw Markdown kilobytes. It measures the largest total footprint any single skill pulls in directly, transitively, or through suite-private state files.
- **Cycle %.** Share of a suite's raw Markdown kilobytes trapped in mutual dependency cycles.
- **Litmus test and borderline pair.** Two decidability checks. A litmus test is an observable check outside the skill's wording that settles whether a concept applies. A borderline pair puts a near-miss beside a real instance to mark the edge.

### Study limits

- **Small, hand-picked sample.** I chose seven main suites, and two of them are mine, Boundary model and Meanpowers.
- **One primary rater family.** Final Pass 1, Pass 2, and Pass 3 numbers come from blind runs on one frontier model family. An earlier pre-unification check across two providers ranked all six tested suites in the same order within 0 to 9 percentage points, which lowers single-model bias without removing it.
- **No controlled behavioral evals across model releases.** Every number below measures skill text and dependency structure, not output quality. Claims that Boundary model improved across releases while Meanpowers stalled come from my own daily use, and Superpowers v6.4.2's speed and token gains come from its release notes.
- **Confirmation bias.** I designed the rubric while testing my own hypothesis, and several counterexamples forced me to revise it.

## 1. Core thesis, analogies, and how skills age

Most agent skills age badly because they script procedural workarounds for today's model weaknesses. When stronger models ship, those guardrails get in the way and force rewrites. In my own use, skills built around a small, checkable conceptual model aged in reverse. Newer models held the vocabulary without drifting and produced better work from the same text.

### Four quadrants and my path across them

Plotting procedural weight horizontally against conceptual weight vertically creates four regions:

- **Shortcuts.** Light procedure and light concepts. Five-minute saved prompts like Matt Pocock's March 2026 `/grill-me`.
- **Polyfills.** Heavy procedure and light concepts. Like CSS polyfills for old browsers, they patch what today's models fail to do alone, as in Superpowers.
- **Mammoths.** Heavy procedure and heavy concepts. Large suites that resist steering and edits, as in Meanpowers and Impeccable.
- **World models.** Heavy concepts and light procedure. A small shared vocabulary wrapped in thin, disposable workflows, anchored by Boundary model at 64.3% conceptual share. Jamie Mill's `layers-conceptual-model` sits nearby at 44.9% across only 7.3k characters, far left of Meanpowers's 58k Mammoth footprint.

Absolute weight matters alongside ratio. Matt Pocock's `grill-with-docs` at 30.9% conceptual share across 8.3k non-format characters and Impeccable at 24.7% across 65.8k non-format characters share nearly the same ratio, yet sit eight times apart in size. Ratio alone collapses a light tool and a Mammoth onto one point.

I walked through all four quadrants myself. Starting from Jesse Vincent's Superpowers, I grafted Ryan Singer's Shape Up method onto it in Meanpowers and built a Mammoth where you had to live within the system. Tired of the weight, I switched to `/grill-me`, which felt fast until larger changes sent the agent wandering without a map. That loop pushed me to build Boundary model, whose vocabulary stayed steady while its workflow skills shrank.

Two Boundary model commits show that thinning. Commit `abae18d` on October 30, 2026 deleted `references/slicing-strategies.md` once models outgrew guided slicing prompts. That edit left `enabling slice` and `parallel change` defined in `slice/SKILL.md` with no step using them. PR #24 at commit `f5f8251` cut both definitions because current models already know the terms, replacing them with one inline trigger naming shared internals and breaking contracts. That shrank `slice/SKILL.md` from 2,955 to 2,607 characters and lowered its conceptual share from 48.4% to 35.5%. A lower conceptual score made the skill better. Skip terms the model already knows, and delete any glossary entry no instruction uses.

### Four mental frames

- **Route knowledge versus survey knowledge.** Siegel and White in 1975, building on Tolman's cognitive map, contrast turn-by-turn directions with survey maps. Directions guide a weak navigator on one fixed route and break when a street closes. A map fails a weak navigator and compounds as the navigator improves, opening detours nobody scripted.
- **SQL query versus hand-written loop.** Procedural skills resemble imperative loops tuned to an old engine's quirks. Conceptual skills resemble declarative SQL with the LLM acting as the query planner. A ten-year-old SQL query runs faster when Postgres upgrades its planner, while a hand-rolled loop turns into maintenance debt. A flat bag of rules still lacks the links that let a planner derive answers for unlisted cases.
- **Model weakness versus durable preference.** Before adding a rule, ask which job it does. Weakness fixes expire on the next release, and ban lists are dated on arrival. Anthropic's `frontend-design` bans five current AI clichés including warm cream `#F4F1EA` paired with terracotta `#D97757`, and `madebymustafa`'s `design-taste` closes with "Taste is a checklist you run before you ship. This is that checklist in skill form." By contrast, Clarity writes "Treat the list as a search aid, not a ban." Tradeoff preferences last because a smarter model still cannot guess which side you pick.
- **Stopping rules drawn from the model.** Telling an agent to ask smart questions until it understands gives it nothing to check, so authors add words to patch words. A conceptual model gives a mechanical stop test. In `shape-boundaries`, questions rank by how many boundary changes an answer could add, remove, or redefine, and shaping stops when no open answer can change the map. Good concepts focus the model on a specific subpart of the latent space instead of letting it wander.

### Shipping a vocabulary versus coaching the user to build one

An early scoring run split conceptual text into domain and system concepts `Cd` versus method and artifact concepts `Cm`:

- Boundary model ships a software vocabulary upfront, spending 42.7% of its text, 13,776 characters, on `Cd` versus 2,146 on `Cm`.
- Matt Pocock's `grill-with-docs` coaches the user to build a repo vocabulary in `GLOSSARY.md`, `GLOSSARY-MAP.md`, and ADRs. Only 1.1%, 115 characters, describes software systems, while 3,655 characters define method terms like design tree, frontier, glossary rules, and ADR criteria.
- Meanpowers skewed the same way, spending 20,115 characters on method artifacts like Requirements, Shapes, Context Log, and Acceptance Gates versus 1,287 characters, 2.2%, on software.

### Superpowers evolution and the cost of loosening prose

Between `v5.0.7` in March 2026 and `v7.1.0` in December 2026, Jesse Vincent adapted `obra/superpowers` to stronger models. In `v6.4.2`, `writing-plans` dropped the assumption of an implementer with "zero context, questionable taste" and replaced full code transcripts with design decisions, which the release notes report ran four times faster on a third of the tokens. In `v7.0.0`, `brainstorming` dropped its 9-step checklist and Graphviz `digraph` for open conversation.

Loosening rigid gates still made the prose longer and triggered a near-total rewrite:

- `brainstorming/SKILL.md` and `writing-plans/SKILL.md` grew 70% while staying 94% procedural.
- `brainstorming/SKILL.md` grew from 10.4k to 17.4k characters, 164 to 355 lines, with 96% of its lines rewritten at 4.2% similarity. Even its 6 `v5.0.7` lines on breaking systems into isolated units vanished.
- Inside that 17.4k `v7.1.0` `brainstorming/SKILL.md`, 5.7k characters branch by request type and intent, 5.7k choreograph the chat turn by turn, and 4.3k define a `builder-check` subagent loop, an expanded `<HARD-GATE>` moved to the bottom, and a 7-row Red Flags table.
- Across the full repo, `skills/*.md` grew 50%, from 245 KB to 368 KB, adding 47 KB `diagnosing-superpowers` and expanding `subagent-driven-development` from 19.5 KB to 53.1 KB and `executing-plans` from 2.5 KB to 19.9 KB.

### Master Pass 1 conceptual-share table

The initial eight-suite benchmark spanned 1,706 manual segments across three blind runs on December 21 and hit 96.3% unanimous character agreement, 216,827 of 225,137 characters, with zero three-way ties. Clarity and Impeccable below show December 22 three-trial means after adding action-verdict, CLI-manual, and worked-example inheritance rules. Single-run rows are marked directly. Under the December 22 CLI-manual rule, pstack's 19.3% would sit slightly lower because `statechart` fell to 0.0%.

| Skill set or suite | Files | Total chars | `P` | `C` | `F` | `C / (C + P)` | Provenance and notes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Boundary model, planning 4 skills pre-PR #24 | 5 | 32,223 | 8,306 | 15,581 | 8,336 | 65.2% | 3 trials Dec 21, 0.6 pp spread, excludes `to-issues` |
| Boundary model, planning 4 skills post-PR #24 | 5 | 31,875 | 8,398 | 15,141 | 8,336 | 64.3% | Single delta on `slice` after PR #24 |
| pstack, 24 `principle-*` skills | 24 | 15,006 | 5,723 | 9,283 | 0 | 61.9% | Single run Dec 21, 5.7% of repo, zero format text |
| Meanpowers, planning set | 10 | 57,788 | 22,294 | 20,463 | 15,031 | 47.9% | 3 trials Dec 21, all 5 skills 66,672 chars at 44.4% C |
| `layers-conceptual-model` | 1 | 7,316 | 4,008 | 3,266 | 42 | 44.9% | 3 trials Dec 22, range 44.0% to 46.7% |
| Pocock `grill-with-docs`, Dec 2026 | 5 | 10,364 | 5,699 | 2,552 | 2,113 | 30.9% | 3 trials Dec 21, `domain-modeling` alone 38.6% |
| Clarity, core 6 files | 6 | 29,111 | 20,458 | 7,517 | 1,136 | 26.9% | 3 trials Dec 22, range 22.4% to 34.8%, Dec 21 was 42.8% |
| Impeccable, 7 core direction files | 7 | 67,489 | 49,586 | 16,251 | 1,652 | 24.7% | 3 trials Dec 22, 1.4 pp spread, Dec 21 was 28.1% |
| pstack, all 60 skills | 91 | 263,974 | 191,050 | 45,827 | 27,097 | 19.3% | Single run Dec 21, `poteto-mode` 13.2%, actions 18.0% |
| Superpowers v5.0.7, planning | 2 | 16,258 | 14,299 | 1,137 | 822 | 7.4% | 3 trials Dec 21, 0.0 pp spread |
| Superpowers v7.1.0, planning | 2 | 27,609 | 24,741 | 1,587 | 1,281 | 6.0% | 3 trials Dec 21, `brainstorming` alone 1.1% to 3.4% |
| tstack, all 10 skills | 10 | 23,478 | 20,442 | 1,294 | 1,742 | 6.0% | Single run Dec 21, 6 of 10 skills at 0.0% C |
| Pocock `/grill-me`, Mar 2026 | 1 | 365 | 365 | 0 | 0 | 0.0% | 3 trials Dec 21, pure shortcut |

No conceptual suite is uniformly conceptual. Each pairs a conceptual core with procedural spokes, and each core does a distinct job. Boundary model scopes and stops work, Clarity diagnoses and restrains prose, and Impeccable bounds how far a visual world may invade page structure across Operate, Read, and Persuade.

Impeccable's three mode files score 62.6% to 82.4% conceptual share, yet `new-work.md` and `new-work-world.md` wrap them in 35k to 37k characters of orchestration, including a `concept-seed` dice-rolling CLI that fights safe defaults, browser daemon loops polling exit codes 2 through 5, and comp sidecar JSON rules. Clarity splits the same way between `edit.md`, `longform.md`, and `medium.md` versus `SKILL.md`, `interview.md`, and `review.md`. Neither Superpowers v7 nor tstack has a conceptual core file.

## 2. Skill-suite coupling and hexagonal architecture

Mid-study, I tested a neat hypothesis. Heavily procedural suites might tangle because each procedure turns into one stage of a bigger procedure, whereas separating a conceptual brain from thin imperative hands decouples the suite. Measuring seven real repositories refuted the simple version of that claim.

### Four architectural choices that actually drive coupling

Rooted in Parnas's 1972 information-hiding principle, Constantine and Yourdon's coupling hierarchy, and hexagonal dependency inversion, four choices explain coupling across all seven repos:

1. **Temporal pipeline slicing with mandatory handoffs.** Slicing one multi-hour job into incomplete stages produces skills that look modularized yet act as one big function. Superpowers's `brainstorming` ends with a `<HARD-GATE>` requiring `superpowers:writing-plans` "and no other skill", and Meanpowers enforces `REQUIRED NEXT SKILL` handoffs where `write-plan` refuses to run without a spec and `write-spec` calls back to `shape`. By contrast, tstack is 94.0% procedural with zero conceptual core and is the cleanest suite in the study. Like Unix utilities `git`, `grep`, and `awk` decoupled by byte streams, tstack composes standalone workflows downward over Git branches and GitHub PRs, which already provide a universal external interface.
2. **Suite-private mutable state files.** Bespoke persistent files impose indirect schema blast radius regardless of conceptual share. Examples include `.superpowers/sdd/<plan>/progress.md`, Meanpowers's `docs/meanpowers/` files, Impeccable's 7 shared artifacts peaking at 16 connected modules on `DESIGN.md` and `design.json`, and Boundary model's `docs/boundary-map.json`. Graceful fallback avoids hard coupling. `shape-boundaries` falls back to code and conversation when no map exists, and pstack skills reading `~/.cursor/rules/pstack-models.mdc` carry inline defaults.
3. **Router-pollution cycles.** Three independent suites made the same packaging mistake by putting shared leaf policies inside a top-level router. Meanpowers hosts `file-management.md` inside `use-meanpowers`, Superpowers v7 hosts `references/` inside `using-superpowers`, and pstack hosts its Subagents policy and `playbooks/eval.md` inside `poteto-mode`. Workers point back up into the router and turn a hierarchy into a suite-wide cycle. Meanpowers is 44.4% conceptual yet 100.0% cyclic for this exact reason.
4. **Reaching into sibling internals.** Calling private scripts, numbered phases, or mid-flow flags locks siblings together. Superpowers's `executing-plans` calls `../subagent-driven-development/scripts/` and reads `../requesting-code-review/code-reviewer.md`. Impeccable's `new-work.md` embeds an early exit for `shape.md`. Boundary model's `review-boundaries` calls `render-map.mjs` and `shoot-map.mjs` inside `visualize-boundaries/scripts/`, while three map skills run `check-map.mjs` inside `use-boundary-model/scripts/`.

### Star arrow direction and Boundary model's two halves

Clarity, pstack, and Boundary model all look like stars, yet arrow direction flips maintenance cost. When a procedural hub points outward to every leaf, adding or retiring a leaf forces hub edits. When a strictly passive conceptual core sits at the center, as in `use-boundary-model` with zero outgoing hard links and seven incoming ones, thin adapters point inward and swap freely. The narrow hexagonal claim holds. When a domain does not already live on a universal interface like Git or plain prose, isolating the bespoke model as a passive leaf keeps adapters acyclic and swappable.

Even there, Boundary model split into two halves:

- **Loose planning half.** Its four planning skills around `use-boundary-model` stay decoupled, needing only 21.7 KB cold when `shape-boundaries` runs without `map-format.md`.
- **Tighter map-lifecycle half.** `extract-boundaries`, `update-boundaries`, `review-boundaries`, and `visualize-boundaries` form a four-skill chain peaking at 35.0 KB direct footprint on `update-boundaries` and share multi-writer schema coupling on `docs/boundary-map.json` across 76.5% of the suite. That JSON contract is a clear trade. `boundary-map.schema.json` and `check-map.mjs` remove temporal session coupling so `visualize-boundaries` ignores how the file was created, yet changing a schema field touches all four map skills and three helper scripts.

### Four measurement traps uncovered during audits

- **Relative amplification punishes dependency inversion.** Dividing coupled footprint by a skill's own size marks lean 2.8 KB `update-boundaries` over its 35.0 KB transitive reach at 12.7x while scoring a 40 KB monolith at 1.0x. Absolute ArtMax ECS paired with Cycle % avoids that distortion.
- **Choice menus differ from sequential chains.** Early plots made Clarity look tightly coupled because `SKILL.md` fanned five arrows to its references. In practice `SKILL.md` picks one mode per run, capping a single run at 17.3 KB and the heaviest worker chain at `review.md` into `edit.md`.
- **Single-skill packaging hides internal tangles.** Auditing Impeccable by folder sees one skill and zero edges. Auditing its 50 internal modules reveals three cycles, including an 8-module `new-work` loop plus `live` with `live-setup` and `audit` with `audit.native`.
- **Zero-dependency leaves hide pipeline bloat in medians.** Superpowers v7 has eight isolated leaves like `test-driven-development` and `verification-before-completion` that pull its median worker footprint down to 10.2 KB while its delivery pipeline reaches 130.1 KB.

### Verified coupling table across seven suites plus `skill-mri`

The four suites pinned in `skill-mri`'s `evals.json`, Clarity, tstack, Boundary model, and Meanpowers, hit 0.00 KB ArtMax ECS spread and 0.00 percentage-point Cycle % spread across three blind runs. Superpowers v7's 15-unit audit covers its 15 top-level `SKILL.md` files, 148.87 KB of the repo's 368 KB, excluding nested helper prompts. Under the merged `skill-mri` rule that excludes advisory `when-to-use` redirects, Superpowers sits at 33.5% cycle and 130.1 KB ArtMax ECS. Treating `see ../using-superpowers/references/` as advisory drops it to 0.0% and 93.3 KB, while counting the `when-to-use` redirect raises it to 46.6% and 130.1 KB.

| Suite | Units | Total KB | Internal breaches | Cycles, largest | Cycle % | Private files | ArtMax ECS |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| Clarity, module view | 6 | 28.87 | 0 | 0 | 0.0% | 0 | 9.82 KB |
| tstack, all skills | 10 | 24.02 | 0 | 0 | 0.0% | 0 | 10.51 KB |
| `skill-mri`, post-fix modules | 5 | 22.46 | 0 | 0 | 0.0% | 0 | 22.46 KB |
| Boundary model, planning 5 incl. `to-issues` | 5 | 37.80 | 0 | 0 | 0.0% | 0 | 27.20 KB |
| Boundary model, all 9 skills | 9 | 62.27 | 4 | 0 | 0.0% | 1 to 2 | 47.67 KB |
| Meanpowers, all 5 skills | 5 | 66.07 | 4 | 1, 5 units | 100.0% | 2 to 4 | 66.07 KB |
| Meanpowers, ref-split counterfactual | 6 | 66.07 | 0 | 0 | 0.0% | 4 | 58.70 KB |
| Superpowers v7.1.0, 15 top-level `SKILL.md` | 15 | 148.87 | 4 | 1, 4 units | 33.5% | 2 to 3 | 130.10 KB |
| pstack, all 60 skills | 60 | 274.80 | 10 | 1, 7 units | 34.1% | 4 | 146.20 KB |
| Impeccable, module view | 50 | 405.10 | 3 | 3, 8 units | 35.8% | 7 | 173.20 KB |

## 3. Case study of pstack's two-tier anatomy

Dissecting Lauren Tan's 60-skill `pstack` plugin inside `cursor/plugins` shows what static inspection uncovers in a large library, 91 files totaling 263,974 body characters or 274.8 KB raw:

- **39.4% is self-referential machinery.** Three skills total 104,000 characters, `poteto-mode` at 72.8k, `poteto-help` at 22.8k, and `setup-pstack` at 8.4k. `poteto-mode/SKILL.md` alone scores 0.5% conceptual share and hardcodes specific model slugs.
- **54.9% is action tooling.** Thirty-three action skills total 145,000 characters, led by procedural tools like `statechart` at 21.5k, `create-verification-skill` at 15.2k, `automate-me` at 6.9k, and `ketchup` at 6.1k, with `typescript-best-practices` at 11.9k as the one sizable craft exception.
- **5.7% holds the durable judgment.** Twenty-four atomic `principle-*` skills average 625 characters with zero format boilerplate. Twenty-two of 24 have zero outgoing links and none point back to `poteto-mode`, so individual principles like `principle-test-behavior-not-implementation` lift straight out without the 73k orchestrator.

Grouping those 24 principles under `poteto-mode`'s own five headings shows a sharp gradient inside the principles rim:

| pstack principle group | Skills | Total chars | `P` | `C` | `C / (C + P)` | Notable examples |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Architecture | 6 | 3,895 | 225 | 3,670 | 94.2% | 4 at 100% C, `type-system-discipline` 90.1% |
| Verification | 5 | 3,790 | 1,627 | 2,163 | 57.1% | `test-behavior-not-implementation` 97.5% vs. `sequence-verifiable-units` 0% |
| Core | 10 | 6,061 | 2,777 | 3,284 | 54.2% | Mixed craft stances and session habits |
| Meta | 1 | 261 | 160 | 101 | 38.7% | Single short meta-rule |
| Delegation | 2 | 999 | 934 | 65 | 6.5% | `guard-the-context-window` 0%, `never-block-on-the-human` 8.7%, runtime polyfills dressed as principles |

Structurally, pstack proves two things. First, its 7-skill operational cycle and 146.2 KB footprint vanish without changing procedurality by a single point. Moving 9 KB of shared policies out of `poteto-mode` into passive leaves drops cycles from 34.1% to 0.0%, leaves `poteto-mode` at 137.6 KB while capping non-router skills at 29.0 KB on `figure-it-out`, and shrinks `interrogate`, `automate-me`, and `show-me-your-work` from 137 to 145 KB down to 11 to 12 KB. It also carries ten internal breaches, such as `interrogate` running `arena` Phases A, B, and F while skipping C, D, and E.

Second, even after lifting out the principles rim, those 24 files sit as independent maxims on a shelf rather than one connected model, orbiting a procedural router pinned to today's models.

## 4. Concept grounding, leaky ontologies, and taste versus models

High conceptual weight is necessary for an evergreen model, yet not sufficient. Measuring raw conceptual share is like counting lines of tests. It tracks effort, not whether assertions catch bugs. Meanpowers's `shaping-concepts.md` scored 77% to 81% conceptual in Pass 1 and 62% ontology in the four-bucket pilot, yet failed daily use because its vocabulary moved ambiguity to the periphery instead of resolving it.

### Sound ontology versus ontology bloat

Comparing Meanpowers's `shaping-concepts.md` with Boundary model's `use-boundary-model/SKILL.md` surfaced four concrete splits:

1. **External falsifiability.** Saying "paperwork versus territory" was slightly loose because a boundary map is also a document. The real test is whether evidence outside the document can prove a claim wrong. Code or UI settles whether Shopper can Delete order. Nothing in the product settles whether "We will use Clerk authentication" belongs in `R` or `S`, or whether a note is an expectation or a constraint. `shaping-concepts.md` explicitly hands Clerk back with "Both are possible, and deciding requires clarifying with the user."
2. **Explicit outside versus junk drawer.** When `R` and `S` left items over, Meanpowers invented Context Log, defined as "important points made by the user that are not R nor S", with an `other` enum. An audit caught that its prose list and table enum disagree, with `expectation` and `constraint` only in the enum, `tradeoff` and `assumption` only in prose, and no rule using the type. `use-boundary-model` instead defines Implementation choice to keep details out of the map.
3. **Litmus tests and borderline pairs on seams.** `use-boundary-model` puts near-miss contrasts across neighboring concepts. An API key is a Resource where customers create and revoke it and only auth plumbing inside the API. Checking a coupon is a Step inside paying, while checking seat availability or booking a delivery slot before shopping is a Capability with an independent output. Charge processors and fraud checks are Components while HTTP routes and database adapters are not. Revenue charts become Resources once saved and named, and alerts are Resources while notifications are Outputs. By contrast, Meanpowers's `acceptance-gates.md` ships six long positive examples with zero borderline pairs, and contradicts itself by declaring `"browser validation"` not a proof then writing `"Browser validation."` as the proof in five of six examples.
4. **Load-bearing invariants.** `use-boundary-model`'s invariants let `check-map.mjs` validate maps mechanically and give `shape-boundaries` its stopping rule. `shaping-concepts.md` enforces no invariants across its parts and admits Derived Actor Journeys "may not apply cleanly in every context."

### The deletion test

Delete one concept from a skill. If the remaining definitions read unchanged, you have a list of rules. Dropping any of the seven writing defects in `clarity/references/edit.md` leaves the other six intact. Delete Resource or Consumer from `use-boundary-model`, and Boundary, Capability, Area, and Output break because they form a connected model.

### Why automated grounding depth trees failed

Three frontier models from two providers tested whether concept dependency trees or a "grounding depth score" could separate concrete models from bloat across five files, `use-boundary-model`, `shaping-concepts`, `clarity/edit`, `impeccable/mode-operate`, and `impeccable/mode-persuade`. All three reached the same verdict. The tree works as a short single-concept teaching diagram, and fails as an automated metric.

Six findings killed the depth score:

1. **Healthy ontologies loop.** Graphing `use-boundary-model`'s 14 definitions showed 7 core concepts forming one cycle with zero terminal nodes, rising to 12 of 14 once guidelines are added. Skills contain two distinct links, "defined using" and "decided by". Definitions can loop as long as decisions exit to observable evidence. Any cycle or depth penalty punishes the strongest file in the corpus.
2. **Real grounding is shallow.** Working concepts hit ground in two or three hops, moving from term to gloss to a test or contrast pair. Deep multi-layer trees do not appear in real skills.
3. **Fuzzy-word counts fail to separate files.** Evaluative words versus hard quantifiers per 1,000 words scored Boundary model 2.7 / 23.3, Shaping 11.8 / 7.5, Clarity 19.4 / 16.7, Operate 18.7 / 39.9, and Persuade 18.6 / 37.3. Every file still held 5 to 11 vague deciding words, including `important`, `meaningful`, and `simplest` inside `use-boundary-model`.
4. **False concreteness rewards trivial rules.** Mechanical rules like "a book opens to two pages on one gutter", "name a capability with a verb", `A1 / A2-A` IDs, or buzzword bans score highest while leaving judgment untouched. One model's counterexample, "Our robust parser processes incoming requests", passes Clarity's literal "names an actor" check while proving nothing about robustness.
5. **An ungrounded exception undoes a grounded rule, and five fuzzy words are no clearer than one.** In Clarity, Formula carrying the argument grounds directly in the Flatten test and Relation test, then two lines later says "Keep an earned contrast" without defining `"earned"`, which appears 5 times in `edit.md` and 9 times across Clarity. Splitting good writing into Image, Stance, Rhythm, Warmth, and Memorable line without criteria trades one vague word for five. The one useful graph signal across all five files was **high fan-in on undefined words**, which surfaced `"earned"` in Clarity and `"category"` in Operate.
6. **Variance lives inside files, not neatly between them.** Two of the three models independently picked one paragraph in `impeccable/reference/mode-persuade.md` as the sharpest contrast. "A clear action in its working form" grounds directly in an airline's route-and-dates search versus a decorative link pointing elsewhere, then lines later "Go further" spins sideways through "a bolder use of the same world", "a larger or stranger focal move", and "a composition the category would not attempt" with no exit test. The third model recommended contrasting Resource against "important meaning", and "Importance without mechanism" against "an earned joke".

Two dissents kept the panel honest. One model argued that telling the agent to clarify Clerk with the user is good product guidance, and penalizing it risks rewarding invented certainty. Another noted that Context Log was mild in isolation and that the five-file panel had no truly bloated ontology specimen, leaving the bloat half of the hypothesis only partially tested.

One line from the panel summed up the rule. "A concept can be abstract, and concepts can define each other. But when the agent must choose, something outside that vocabulary has to settle the choice." Repeatability tests decidability directly. Run a skill twice or three times in fresh sessions on the same input and inspect every disagreement, remembering that 96.1% overall agreement in the four-bucket pilot still hid a 15.1 percentage-point swing on 1.7k `grilling/SKILL.md`.

### Two-pass grounding lessons and the four-tier map

Two design lessons shaped Pass 2 across 11 audited skills:

- **Pass 1 must filter before Pass 2.** Scanning raw Markdown invented 18 workflow-routing "concepts" inside `superpowers-brainstorming`, turning every `if`-branch like "opted out of the questions" into a named concept. Filtering to `C` spans first collapsed `brainstorming` to 3 tiny concepts and 0 pairs.
- **Count all conceptual terms, not only explicitly defined ones.** Filtering to explicit definitions caused survivorship bias. In one blind trial, 11 of 12 marked-only concepts were ungrounded, so excluding them inflated Clarity from 50.0% litmus on all conceptual terms to 66.7% and 72.7% across two trials on explicitly defined terms only, rewarding undefined bolded labels.

Pass 2 results across 11 skills sort into four tiers. Three procedural and CLI tool manuals sit in Tier 4 with near-zero conceptual vocabulary once Pass 1 strips workflow gates and CLI specs. `superpowers-brainstorming` drops to 3 concepts and 0 pairs, `pstack-statechart` drops to 0 concepts and 0.0% Pass 1 share after CLI flags and exit codes moved to `P`, and `tstack-file-pr` sits at 0 to 2 concepts after worked examples inherited their parent rule's bucket.

| Tier and skill | Concepts | Litmus test | Borderline pair | Ungrounded | Key finding |
| --- | ---: | ---: | ---: | ---: | --- |
| **Tier 1, Grounded ontologies and craft** | | | | | |
| `use-boundary-model` | 18 to 21 | 84.9% | 67.1% | 9.9% | Leads on pairs, only Relationship ungrounded |
| `layers-conceptual-model` | 9 to 11 | 87.2% | 27% to 45% | 12.8% | Independent third-party ontology matching Boundary model |
| `pstack-typescript` | 7 to 15 | 78% to 93% | 50% to 67% | 0% to 14% | Pass 1 44.7% to 78.7%, concrete rules like Constructive modeling and Lying guard |
| `boundary-slice`, pre-PR #24 | 3 to 7 | 100% | 0% | 0% | Every smell has a checkable test, lacks contrast pairs |
| **Tier 2, Visual craft with concrete checks** | | | | | |
| `impeccable-core`, 7 files | 28 to 33 | 79.2% | 25.2% | 20.8% | Poetic terms like Costume and Carrier vs. picture ground well inside a 49.6k procedural shell |
| **Tier 3, Leaky or taste-heavy skills** | | | | | |
| `clarity-core`, 6 files | 18 to 20 | 53.5% | 7.2% | 44.6% | Strong tests like Flatten, Relation, and `[TK]`, undercut by `"earned"` and scarce pairs |
| `meanpowers-shape`, 5 files | 19 to 21 | 37.7% | 14.8% | 57.5% | Heavy conceptual text with over half ungrounded |
| `pocock-domain-modeling`, 3 files | 4 to 7 | 1 of 4 to 7 | 1 of 4 to 7 | 50% to 71% | 3-part ADR bar leans on "meaningful", "genuine", and "surprising" |

### Standout small-ontology skills in the wild

An ontology scan on GitHub reviewed roughly 60 search hits and 15 full `SKILL.md` files, alongside a wider skill scan. Only four or five public skills fit the "small ontology plus light procedure" shape, while most self-described framework skills turned out to be checklists or template libraries. Three standouts merit citing directly, with additional hits and counterexamples indexed in Section 8:

- **`jamiemill/layers-skills`.** Combining `layers-intro` at 9.4 KB and `layers-conceptual-model` at 7.5 KB, this is the closest public twin to Boundary model. It ships seven product-design layers, four kinds of progress, three object tests called instanceable, structured, and useful, and named failure modes called Shapeshifter, Masked, Broken, and Isolated, describing its light procedure as "a library of techniques, not a script."
- **`emilkowalski/skills`, `animation-vocabulary` and `learn-taste`.** Unmeasured in `skill-mri`, `animation-vocabulary` defines roughly 75 motion terms across 12 categories in 13.2k characters with 6 lookup rules, paired with `learn-taste` mapping 5 feedback signals across 3 generalization levels into `DESIGN.md`.
- **`buidangminh23/spacing-skill`.** Unmeasured in `skill-mri`, this 32.5k layout-rhythm skill uses 3 dials, 4 spacing building blocks under "one owner per gap", and The Proximity Ladder at a `>= 2x` ratio.

## 5. Rules of the road, `skill-mri` design notes, and secondary ideas

### Policy versus Procedure and Ontology

Putting pstack's `typescript-best-practices` at 11,857 characters beside `principle-type-system-discipline` at 679 characters exposed an ambiguity in binary `P` versus `C`. Every line in both files is a do or don't at different zoom levels. Neither scripts session steps, and neither builds a connected world model.

Extending wayfinding split non-format text into three buckets, with Format set aside:

1. **Procedure, turn-by-turn directions.** Steps, ordering, gates, tool calls, and routing. Expires fastest.
2. **Policy, rules of the road.** Standalone craft standards, do's and don'ts, taste stances, and isolated defect catalogs. Policy splits into two shelf lives. Low-level syntax recipes fade into models or linters, while high-level tradeoff stances last.
3. **Ontology, the map.** A connected graph of named concepts, relationships, and structural invariants. Compounds as models improve.

A two-pass four-bucket pilot called `ppo-v2`, extracting a concept-relation graph before labeling spans, reached 96.2% span agreement, 301 of 313 spans, and 96.1% character agreement, 40,201 of 41,832 manual characters, across two blind trials on 8 files totaling 43,084 characters. Policy and Ontology disagreed on only 2 spans totaling 529 characters, or 1.3%. `use-boundary-model` scored 79.1% to 81.3% Ontology, `shaping-concepts.md` 61.9% to 62.4% Ontology, `clarity/edit.md` 79.7% to 81.9% Policy with 0.0% Ontology, `ADR-FORMAT.md` 80.6% Policy with 0.0% Ontology, and `tstack/modernize` 79.2% Procedure with 0.0% Ontology.

To keep `skill-mri` lean, I stayed with three buckets instead of four. Cross-tabulating all 40,201 unanimous characters from `ppo-v2` against their `P / C / F` labels showed where Policy landed:

| Wayfinding bucket | Unanimous chars | Landed in `P` | Landed in `C` | Landed in `F` |
| --- | ---: | ---: | ---: | ---: |
| Procedure, turn-by-turn directions | 7,993 | 100.0% | 0.0% | 0.0% |
| Policy, rules of the road | 12,428 | 26.9% | 73.1% | 0.0% |
| Ontology, connected map | 15,111 | 1.8% | 98.2% | 0.0% |
| Format, artifact shape | 4,669 | 4.5% | 0.2% | 95.3% |

The 73.1% of Policy that landed in `C` holds craft judgments, named smells, and domain-boundary criteria. The 26.9% that landed in `P` holds naming conventions, phrasing habits, and mechanical conduct rules like naming capabilities with a verb, preferring positive phrasing, using `[TK]`, and phrasing questions so "yes" accepts your recommendation.

### `skill-mri` self-audit and open tensions

A blind self-audit of `skill-mri` before PR #48 scored 43.5% conceptual share overall across 22,570 stripped characters. Its three conceptual cores sat above 60%, `pcf-rating.md` at 61.1%, `concept-grounding.md` at 66.7%, and `coupling-structure.md` at 60.3%, beside a 4.9% router in `SKILL.md` and a 0.0% renderer in `report-visuals.md`. All 14 concepts had litmus tests and 12 had borderline pairs.

That self-audit caught two stray phase mentions, "for Pass 2" in `pcf-rating.md` and "when Pass 3 ran" in `report-visuals.md`, that pushed cycle mass to 86.4% under strict mention counting, plus a separate one-way path link `references/report-visuals.md` inside `coupling-structure.md` and label drift across files. I fixed those leaks before merging PR #48, bringing the final files to 22.46 KB raw and 22,581 stripped characters, and did not run a second post-fix self-audit.

I also discarded an early 250-line Python regex pre-segmenter because hardcoded heuristics broke my own rule against procedural plumbing. Only character math and Tarjan graph math belong in Python, while semantic boundaries stay in the rubric. An optional fast classifier path handling the clear 95% of spans while escalating the ambiguous 5% remains parked.

Four open methodological tensions stay documented rather than over-patched:

- **Format versus Procedure on naming and layout rules.** Naming and phrasing rules from the 26.9% Policy-in-`P` slice, plus prose layout specs in `report-visuals.md`, govern output shape rather than session steps and may belong in `F`. On `skill-mri` itself, 28.1% of characters, 48 of 153 spans, sit on a seam, swinging its conceptual share from 38.7% to 59.2%.
- **Imperative craft rule tables.** Imperative tables produced the widest Pass 1 swings on external repos. `pstack-typescript` spanned 44.7% to 78.7% once code blocks inherited their rule's bucket, and one 2,147-character table moved `clarity/references/medium.md` from 0% to 69.4% conceptual share.
- **Gate terms inside `P` spans escape Pass 2.** Procedural gate phrases like `"undefined deciding word"`, `"advisory pointer"`, and ArtMax ECS sit outside Pass 2, and 8 of `skill-mri`'s 14 passing concepts still carry soft secondary words like `"layout"` or `"independent"`.
- **Module versus folder granularity.** Single skills running fixed sequential passes hide internal cycles unless audited at module level.

### Secondary ideas worth keeping

- **Deliberate openness.** Words like "stranger" in Impeccable may stay vague on purpose to preserve creative room, so not every open word is a defect.
- **Goodhart risk.** Rewarding decidable checks encourages authors to add trivial ban lists and mechanical ID schemes that score high without improving judgment.
- **Shifting baseline knowledge.** What a model already knows, like "palette", versus bespoke jargon, like "signature move", shifts every generation, so the right glossary shrinks over time.
- **Graph extraction irony.** Automated concept-graph extraction works best on clean ontologies that need it least and breaks down on fuzzy prose where you want help.
- **Rater overfitting.** Patching the rubric around benchmark artifacts like `*-template.md` or `REQUIRED SUB-SKILL` tunes the rater to the test set instead of real skills.
- **Folder roles mislead.** Splitting files by folder role put `grill-with-docs` at 83% conceptual share when span rating put it at 30.9%.
- **Core defines, adapter decides.** In modular suites, a core file often defines concepts while adapter files apply them, so auditing one file in isolation can miss where decisions happen.

### Visual formats tested during this work

Five visual views proved useful for articles and posts:

1. **Network silhouettes.** Two edge weights only, faint advisory versus bold hard dependency, private state files as squares, and conceptual cores at 50%+ shaded blue so cycles and hubs pop on sight.
2. **Four-quadrant scatter.** Procedural characters on X, conceptual characters on Y, separating Shortcuts, Polyfills, Mammoths, and World models by both ratio and mass.
3. **Per-file conceptual-share lanes.** Horizontal strips showing every file inside a suite, exposing the core-plus-spokes split.
4. **Four-bucket ternary triangle.** Plotting Procedure, Policy, and Ontology shares after setting Format aside.
5. **Span-highlight view.** Color-coding a real file's `P`, `C`, and `F` spans inline so readers see what the numbers mean on actual prose.

## 6. Standalone X post seeds and flagship article spine

Three independent thread distillations collapsed the first half of this work into ten unanimous points and five standout singles. Combined with the coupling and pstack findings, each seed carries one standalone angle and points back to Sections 1 to 5 for exact figures.

### Structure and coupling

1. **Check which way the arrows point on a star.** Outward procedural hub versus passive inward conceptual core, Section 2.
2. **Procedure is fine when it is cheap to delete.** Same 6.0% conceptual share, opposite maintenance cost in tstack versus Superpowers, Sections 1 and 2.
3. **You often want 6% of a big skill library.** Dedicated pstack teardown across 39% machinery, 55% action tools, 6% liftable principles, and the 9 KB policy split, Section 3.
4. **Router pollution across three repos.** The exact same packaging bug hosting shared references inside top-level routers in Meanpowers, Superpowers, and pstack, Section 2.
5. **Why tstack decouples without a brain skill.** Refuting "procedural equals coupled" via universal Git and PR interfaces, Section 2.
6. **Modularized, yet still one big function.** Why temporal pipeline slicing traps skills in rigid handoffs even across separate folders, Section 2.

### Aging, polyfills, and conceptual weight

7. **Flexibility in prose costs words.** Dropping checklists in Superpowers grew planning prose 70% and triggered a 96% rewrite, Section 1.
8. **Directions expire while maps compound.** Siegel and White wayfinding and the SQL query-planner analogy, backed by Boundary model commit `abae18d`, Section 1.
9. **Fix a weakness or state a preference?** Ban lists like `frontend-design` clichés age on arrival, while Clarity's search-aid stance and tradeoff preferences last, Section 1.
10. **Rules have two shelf lives.** Expiring syntax recipes versus durable tradeoff stances inside Policy, Section 5.
11. **Shipping a vocabulary differs from coaching the user to build one.** Boundary model's upfront software model versus `grill-with-docs` repo elicitation, Section 1.
12. **A lower conceptual score can mean a better skill.** Skip terms the model already knows and cut unused glossary entries, Boundary model PR #24, Section 1.
13. **Give the agent a reason to stop.** Unbounded question coaching versus `shape-boundaries` stopping on boundary impact, Section 1.

### Concept grounding and taste

14. **The deletion test.** Rule catalogs versus connected models, contrasting Clarity's seven defects against `use-boundary-model`, Section 4.
15. **Five fuzzy words are no clearer than one.** Replacing "good writing" with five undefined labels, and how undefined `"earned"` undercuts Clarity's Flatten test, Section 4.
16. **Taste becomes useful when you can test it.** The single-paragraph `mode-persuade.md` contrast, and why Impeccable still wraps grounded terms inside a 49.6k procedural shell to fight default AI design drift, Sections 1 and 4.
17. **Can anything outside the document prove it wrong?** External falsifiability in Meanpowers's `shaping-concepts.md` and Context Log junk drawer versus Implementation choice, Section 4.
18. **Teach the difficult distinction.** One borderline pair on the seam beats six positive worked examples, Section 4.
19. **Run it twice and diff, even at 96% agreement.** Repeatability exposes leaky seams, and high aggregate agreement can still mask swings on small files, Section 4.

### Flagship article spine

1. **Structure first.** Why I left coupled pipelines and meshes, contrasting Superpowers, Impeccable, and Meanpowers against tstack, Clarity, pstack, and Boundary model's inward star plus its two-halves audit.
2. **Knowledge mix and shelf life second.** Directions, rules of the road, and maps. Why polyfills grow and churn when loosened, and why a stable conceptual core belongs at the center.
3. **Grounding and decidability third.** Why conceptual weight fails without external falsifiability, litmus tests, borderline pairs, and independent-run repeatability.

## 7. Fixes required in `_draft/how-to-build-evergreen-skills.md`

Future writing threads revising [how-to-build-evergreen-skills.md](../_draft/how-to-build-evergreen-skills.md) should anchor every fix against the quoted draft text below:

- **Frontmatter description.** `"Measured across four skill sets and my own path to building boundary-model."` Update the scope count to match the suites finally cited.
- **Opening typo.** `"they act as a clutch until models get better. The clutch then gets in the way."` Replace both occurrences of "clutch" with "crutch".
- **Opening prose slip.** `"It helps getting from rough idea to spec through `shape`->`slice`->`refine` process"` Rewrite for natural English.
- **Unresolved placeholder.** `"[TODO: link to first-skill postmortem]"` Replace with the published link or cut.
- **Outdated file-role method sentence.** `"splitting files deterministically by role: workflow and process files on one side, concept and model-format files on the other."` Replace with span-level rating from `skill-mri` and note why file-role splits misled, especially on `grill-with-docs`.
- **Outdated whole-file table and inline figures.** Replace the table under `"## What the repos actually show"` plus `"almost three quarters"` and `"slice is 3.0k"` with Section 1's verified span numbers. Superpowers v5 is 7.4% and v7 is 6.0% rather than 0%. `grill-with-docs` is 30.9% with 1.1% software model rather than 83%. Meanpowers planning is 47.9% rather than 26%. Boundary model planning is 64.3% post-PR #24 rather than 73%, and `slice` is 2.6k rather than 3.0k.
- **False `<HARD-GATE>` claim.** `"Jesse Vincent dropped the March `<HARD-GATE>`, Graphviz `digraph`, and 9-step checklist"` Correct this. `<HARD-GATE>` was not dropped in `v7.1.0`. It moved to the bottom of `brainstorming/SKILL.md` and grew to cover opt-outs and spikes. Only the 9-step checklist, Graphviz `digraph`, and code transcripts in `writing-plans` were removed.
- **Missing SVG embeds.** `../images/evergreen-skills-quadrants.svg`, `../images/evergreen-skills-journey.svg`, and `../images/evergreen-skills-measured.svg` do not exist in `images/`. Generate final visuals from verified figures.
- **Missing analytical pillars.** Add concept grounding from Section 4 so conceptual weight is not sold as sufficient alone, add coupling structure and Boundary model's two-halves split from Section 2, and cite third-party anchors from Sections 1 to 4.

## 8. Verified public repository reference index

All repositories and commits below are public and verified on GitHub.

| Repository | Commit or tag | Scope |
| --- | --- | --- |
| [meaningfool/skills](https://github.com/meaningfool/skills/tree/main/skills/skill-mri) | `903423f`, PR #48 | `skill-mri` 3-pass audit skill, earlier PR #46 `845aa42` and PR #47 `eca8107` |
| [meaningfool/boundary-model](https://github.com/meaningfool/boundary-model) | `3af634b9bfbb`, `abae18d`, `f5f8251`, PR #24 | Full 9-skill suite, `slicing-strategies.md` deletion, and `slice` cleanup |
| [meaningfool/meanpowers](https://github.com/meaningfool/meanpowers) | `720d696a9898` | All 5 skills, 13 files |
| [obra/superpowers](https://github.com/obra/superpowers) | `v5.0.7` `1f20bef3f59b`, `v6.4.2`, `v7.0.0`, `v7.1.0` `522986dabe61` | Planning evolution plus 15 top-level `SKILL.md` coupling audit |
| [mattpocock/skills](https://github.com/mattpocock/skills) | `a6bdfd9fed6c` Mar 2026, `6634aff3416b` Dec 2026 | `/grill-me`, `grill-with-docs`, and `domain-modeling` |
| [addyosmani/clarity](https://github.com/addyosmani/clarity) | `e27ceeff6036` | Core 6 files |
| [pbakaus/impeccable](https://github.com/pbakaus/impeccable) | `cd6468b3fa29` | 7 core direction files for Pass 1 and 2, 50 modules for Pass 3 |
| [t3dotgg/tstack](https://github.com/t3dotgg/tstack) | `b4260d887cf2` | All 10 skills |
| [cursor/plugins](https://github.com/cursor/plugins/tree/main/pstack), `pstack` | `6e5454d31229` | All 60 skills, 91 files |
| [jamiemill/layers-skills](https://github.com/jamiemill/layers-skills) | `a201dc8c2011` | `layers-conceptual-model/SKILL.md` and `layers-intro` |
| [emilkowalski/skills](https://github.com/emilkowalski/skills/blob/main/skills/animation-vocabulary/SKILL.md) | `main` | `animation-vocabulary` and `learn-taste`, unmeasured scan |
| [buidangminh23/spacing-skill](https://github.com/buidangminh23/spacing-skill/blob/main/skills/spacing-skill/SKILL.md) | `main` | Layout rhythm vocabulary, unmeasured scan |
| [ironyjk/strategy-frameworks](https://github.com/ironyjk/strategy-frameworks/blob/HEAD/ooda/SKILL.md) | `HEAD` | Boyd's OODA model at 11.6 KB, unmeasured scan |
| [kcchien/model-thinking](https://github.com/kcchien/model-thinking/blob/HEAD/SKILL.md) | `HEAD` | Epistemic model tags and "model voting" warning, unmeasured scan |
| [DanMcInerney/architect-loop](https://github.com/DanMcInerney/architect-loop/blob/HEAD/skills/codebase-design/SKILL.md) | `HEAD` | `codebase-design/SKILL.md` at 6.1 KB, unmeasured scan |
| [01clauding/claude-ontology-skill](https://github.com/01clauding/claude-ontology-skill) | `main` | 14.4 KB ontology rules buried in a 7-step checklist, unmeasured scan |
| [samber/cc-skills](https://github.com/samber/cc-skills/blob/main/skills/copywriting-prose-creator/SKILL.md) | `main` | 34.6 KB hybrid prose corpus auditor, unmeasured scan |
| [dominikmartn/hue](https://github.com/dominikmartn/hue/blob/main/SKILL.md) | `main` | 62.3 KB Hero Stage ontology in a 14-phase compiler pipeline, unmeasured scan |
| [anthropics/skills](https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md) | `main` | `frontend-design` ban-list contrast |
| [madebymustafa/design-taste](https://github.com/madebymustafa/design-taste/blob/main/skills/design-taste/SKILL.md) | `main` | `design-taste` checklist contrast |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md) | `main` | 10.1 KB HTML QA linter contrast |
