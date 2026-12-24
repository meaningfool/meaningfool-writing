---
title: "How to build evergreen skills"
date: 2026-12-17
description: "Procedural structure expires with every model release, while conceptual structure gets better. Measured across four skill sets and my own path to building boundary-model."
tags: ["ai", "skills"]
topics: ["ai-agents"]
---

# How to build evergreen skills

Most agent skills age badly: they act as a clutch until models get better. The clutch then gets in the way. 

I built the [boundary-model](https://github.com/meaningfool/boundary-model) skills that got better with each new model. It helps getting from rough idea to spec through `shape`->`slice`->`refine` process that relies on a lightweight `boundary model` ontology.

What I believe makes it evergreen is that it has a high conceptual / procedural structure ratio:
- **Procedural structure** is the how: step orders, checklists, gates, dos and don'ts.
- **Conceptual structure** is the playing field: what the concepts are and how they relate to each other.

![The four quadrants of agent skills: Shortcuts, Polyfills, Mammoths, and World models](../images/evergreen-skills-quadrants.svg)

Light on both sides gives you **Shortcuts**, saved prompts worth five minutes to write. Heavy procedure with light concepts gives you **Polyfills**, patches for what current models fail to do on their own, like CSS polyfills for older browsers. Heavy on both gives you **Mammoths**, tangled skills too complex to steer or maintain. Heavy concepts with light procedure gives you **World models**, a shared vocabulary with thin workflow rules around it.

## My path across the 4 quadrants


I learned that the hard way. Earlier this year, my first serious attempt at writing a planning skill failed miserably [TODO: link to first-skill postmortem]. I had been using Jesse Vincent's [Superpowers](https://github.com/obra/superpowers), wanted more help upstream before coding, and tried to graft Ryan Singer's Shape Up skill onto it in a repo called Meanpowers. It ended up bloated, brittle, and painful to edit. Tired of heavy process, I swung to the opposite extreme and tried `/grill-me` from [Matt Pocock's skills repo](https://github.com/mattpocock/skills), which felt far lighter until larger features sent the agent wandering without a map.

That loop pushed me to build [boundary-model](https://github.com/meaningfool/boundary-model). Then something unexpected happened. Over the next few months, as models improved, I did not have to rewrite it. It got *better*.


![My path across the four quadrants: Superpowers, Meanpowers, /grill-me, and Boundary model](../images/evergreen-skills-journey.svg)

## What the repos actually show

To check whether this was just my impression, I measured the upstream planning skills across all four repos by body character count, splitting files deterministically by role: workflow and process files on one side, concept and model-format files on the other.

| Skill set | Procedural chars | Conceptual chars | Share conceptual |
| --- | ---: | ---: | ---: |
| Matt Pocock `/grill-me`, Mar 2026 | 365 | 0 | 0% |
| Matt Pocock `grill-with-docs`, Dec 2026 | 1,782 | 8,582 | 83% |
| Superpowers `v5.0.7`, Mar 2026 | 16,258 | 0 | 0% |
| Superpowers `v7.1.0`, Dec 2026 | 27,609 | 0 | 0% |
| Meanpowers (`shape`, `spec`, `plan`) | 42,955 | 14,833 | 26% |
| Boundary model (`use-boundary-model` + `shape`, `slice`, `refine`) | 8,782 | 23,441 | 73% |

![Measured character weight of planning skills across procedural and conceptual files](../images/evergreen-skills-measured.svg)

Two trajectories stand out.

First, look at `brainstorming` and `writing-plans` in Superpowers between March and December 2026. As models matured, Jesse Vincent dropped the March `<HARD-GATE>`, Graphviz `digraph`, and 9-step checklist, and stopped having plans write out full code transcripts. Yet the planning skills did not shrink. They grew from 16.3k to 27.6k characters, stayed 100% procedural, and `brainstorming` was 96% rewritten line-for-line. That is the hidden cost of a polyfill. Even when you soften strict gates for smarter models, procedural skills keep pulling you into rewrites.

Second, look at Matt Pocock's repo. `/grill-me` started as four sentences, 365 characters of pure shortcut. By December, `grill-with-docs` paired a thin `grilling` skill of 1.8k characters with 8.6k characters of `domain-modeling` defining glossaries, glossary maps, and ADRs. It left Shortcuts by moving up into conceptual structure.

## How to build evergreen skills

Procedural structure is short-lived. Conceptual structure is evergreen. If you want a skill that improves when the next model drops instead of turning into maintenance work, three habits make the difference.

**Put the weight in the vocabulary, not the steps.** In `boundary-model`, almost three quarters of the planning text lives in `use-boundary-model` and its map format, defining a small consumer-first vocabulary: `consumer`, `provider`, `boundary`, `resource`, `capability`, and `interface`. The workflow skills around it stay thin: `shape-boundaries` is 3.9k characters, `slice` is 3.0k, `refine` is 1.9k. Earlier models drifted on those terms during long sessions. Newer models hold them cleanly on their own, so the same conceptual core keeps producing better output.

**Draw your stopping rules from the model.** Procedural skills bloat when you try to patch fuzzy judgment with more instructions. Tell an agent to "ask high-leverage questions" or "know when to stop", and every time it misses, you add another rule. A conceptual model gives you a mechanical test instead. In `boundary-model`, a question is high leverage if its answer changes a boundary, and shaping stops when no open question can change the map.

**Keep polyfills thin and separate.** Sometimes today's model genuinely needs a guardrail or a formatting nudge. Write it, keep it out of your conceptual core, and treat it as disposable. Over the past few months, my `slice` and `refine` skills thinned down to little more than how I want options presented so I can decide quickly. Everything else belonged to the model, and the models caught up.

Bet on conceptual structure, and keep procedural structure light enough to delete.
