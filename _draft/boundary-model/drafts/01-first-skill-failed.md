---
title: "The first skill I built failed miserably. Not the second one."
date: 2026-12-17
description: "Why my first planning skill bloated and drifted in daily use, and how a small data model fixed both problems."
topics: ["product", "ai-agents"]
---

# The first skill I built failed miserably. Not the second one.

In early 2026, I used Jesse Vincent's [Superpowers](https://github.com/obra/superpowers) skills to help me build.

It worked well getting me to a spec and implementing it. But it lacked upstream capabilities to help me go from a rough idea to a number of scoped items. As a PM with no professional experience as a developer, I struggled to navigate product and technical options and trade-offs. I would get drawn into minutiae, only to realize a major assumption had never been settled first.

I set out to fill that gap by adapting Ryan Singer's [shaping skill](https://github.com/rjs/shaping-skills/tree/main/shaping) into my own [Meanpowers](https://github.com/meaningfool/meanpowers) skills.[^1]

Ryan Singer, the author of Shape Up, coined "shaping" for the phase where you explore problem and solution together, letting possible solutions clarify the problem.

Exploring the problem and solution space feels more art than science. What I liked about Ryan Singer's `shaping` skill is that it brought in concepts like `Requirements` and `Shapes`, along with artifacts to build a process around.

Despite my effort to clarify and simplify, it failed in daily use: 
- **Shape blindness.** The agent did not recognize which shapes carried the most consequential trade-offs. 
- **Missed cutoffs.** When shaping, one needs to be specific enough about the options so that they can be compared. But one needs to know when to stop digging at the risk of making decision about details that don't matter until the shape has been decided. 

Did the skill help in the end?
It did help me think more clearly. 
But it did not help the agent, possibly the opposite.

## Two learnings

Looking back at the interaction anti-patterns and how I tried to improve the skill, I observed 2 failure modes.

**Loose concepts bred procedural bloat.** Words like "requirement", "shape", and "component" sound clear to humans, not to a model. Each time the agent misread a term, I added a rule: a hard-gated `How might we` statement, a semantic triaging table, a quota of eight ideation options, full-table redraws after every decision. I piled on procedure to compensate for weak concepts, and the agent dropped parts of the ceremony anyway.

**No objective stopping rule.** Shaping is iterative, so the model had to decide when to stop. My exit rule in `skills/shape/SKILL.md` was: "Terminate the Shaping phase if you believe R/S are highly consistent and S is 'final' in your opinion." A model cannot evaluate "final in your opinion," so it slid into spec details until I interrupted it.

## The second pass: the boundary model

A few weeks later, I started over with [boundary-model](https://github.com/meaningfool/boundary-model) and tackled both causes directly.

First, I defined a small, self-contained ontology: `consumer`, `provider`, `interface`, `capability`, and `resource`. Each term is defined against the others, including what it is not. A database table is not an interface. A framework choice is not a boundary.

Second, I turned that ontology into a data model. A system is a structured map of those objects, and a shaped change is a diff against it: what gets added, modified, or removed.

That gives the agent an objective test. A question belongs in shaping only if different answers would change the map. Questions that change more of the map come first. Questions that cannot change it go to a `Details` list for refinement. When no open question can change the map, shaping stops.

With that structure in place, almost all the procedural weight disappeared.

[^1]: Meanpowers grouped four skills, `capture`, `shape`, `write-spec`, and `write-plan`, ahead of Superpowers' execution layer. While adapting Ryan Singer's `shaping` skill, I dropped breadboarding, moved spikes into their own reference, and added a `Context Log` and `Derived Actor Journeys`.
