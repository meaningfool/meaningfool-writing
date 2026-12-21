---
title: "The first skill I built failed miserably. Not the second one."
date: 2026-12-21
description: "Why my first planning skill bloated and drifted in daily use, and how a tight language and boundary map fixed both problems."
topics: ["product", "ai-agents"]
---

# The first skill I built failed miserably. Not the second one.

![Going from a rough idea to a spec](../images/idea-to-spec-tangle.jpg)

In early 2026, I used Jesse Vincent's [Superpowers](https://github.com/obra/superpowers) skills to help me build my projects. They helped me write specs and organize the development lifecycle with AI coding agents.

It worked best when I already had a clear idea of what I wanted to build. But it lacked an upstream capability to help me frame, scope, and slice rough ideas.

As a PM with no professional experience as a developer, I struggled to navigate product and technical trade-offs. I would often get drawn into minutiae, only to realize a major assumption had never been settled first.

Say I wanted to build an evals tool to compare models on a set of tasks. Do I trigger runs from a CLI or a web UI? What separates a benchmark, a dataset, and a run? Do datasets and results live in local JSON files or in a SQLite database? How do I add a new model without breaking past comparisons?

I set out to fill that gap by adapting Ryan Singer's [shaping skill](https://github.com/rjs/shaping-skills/tree/main/shaping) into my own [Meanpowers](https://github.com/meaningfool/meanpowers) skills.[^1]

Singer coined "shaping" for that phase where you explore problem and solution together. Good shaping relies on the ability to recognize which questions and options are worth exploring to narrow the problem-solution space.

What I liked about his `shaping` skill was that it used concepts like `Requirements` and `Shapes` in an attempt to bring structure to a process that otherwise feels closer to art than science.

Did my version help?

- It definitely helped me think more clearly and be more deliberate about shaping.
- But it felt like the agent was constantly confused, mixing up concepts and failing to steer the process toward the next best question or action.
- And on top of that, it added a bunch of ceremony.

So I dumped it.

## Two learnings

My Meanpowers shaping skill failed in two ways:

### Loose concepts breed procedural bloat

Humans can use loosely defined frameworks because they rely on prior experience and learn over time what words like "requirement", "shape", and "component" mean. To a model, a word is a point in a distribution.

If you define a "task" as "a small, self-contained unit of work", the model still has to judge what counts as "small" and "self-contained". Two runs on the same feature will draw the line in different places.

When the agent misinterpreted a concept in Meanpowers, I fell back on three strategies:

- **Define the word further**, spelling out what it is and what it is not. I kept adding rules explaining that a requirement is an observable outcome, not a preference, a trade-off, or an implementation choice.
- **Add examples** of good and bad usage. I added worked examples, like showing why "use Clerk for auth" is usually a solution option rather than a requirement.
- **Add a process step** to make sure the concept was applied cleanly. Before exploring any options, I forced the agent to list every point from my prompt, sort each one into requirements, side notes, or noise, and wait for my approval.

Each of these strategies adds to the bloat without yielding consistent improvements.

### Subjective judgments fail

Going from idea to spec is an iterative, non-linear process. Everyone would agree on the driving principles:

- Decide on impactful trade-offs first, what I call `shaping`, and iron out the details later, in `refining`.
- Ask the highest-leverage question first.

But:

- How do you decide whether a question belongs in `shaping` or `refining`?
- How do you decide whether one question has higher leverage than another?

You can try to explain to the LLM how to think about it. But as long as you replace one subjective judgment with more detailed subjective judgments, you have just added to the bloat.

Explaining is how you delegate judgment to another human. Objective criteria are how you do it for AI.

## The second pass: the boundary model

### A tight language

A few weeks later, I started over and built [boundary-model](https://github.com/meaningfool/boundary-model). Building on the insights from working on Meanpowers, and from Matt Pocock's release of `/grill-me-with-docs`, I addressed what I believed to be the main problem: the lack of clear and unambiguous language to describe changes to a software system.

At the core of the language is a closed set of six concepts: `boundary`, `consumer`, `provider`, `interface`, `capability`, and `resource`. In the eval example from earlier:

- I am the `consumer`, the eval runner is the `provider`, and through our shared `boundary` the runner exposes its `resources` and `capabilities` to me.
- The CLI is the `interface` through which I get access to the runner's `capabilities`, as would be a web UI.
- `Dataset`, `Benchmark`, and `Run` are `resources` exposed by the eval runner that I can act upon using `capabilities`.
- Registering a model and running a benchmark are the `capabilities` I get access to.

While designing this language, I tried to:

- Stay away from ambiguous loaded words such as "user stories" that have a strong pull but produce vague, inconsistent outputs.
- Avoid lexical overlaps with frameworks like DDD or C4, so that the model does not pull in parts of the latent space that do not match my intent.

![The boundary model applied to the evals tool](../images/eval-tool-boundary-model.svg)

### `diff`-based decisions

The `boundary model` lets the agent describe a software system, and therefore describe a *change* to that system.

Once there is a map you can diff, every judgment becomes an objective check against that map:

- **Does this question belong in shaping?** If different answers would change the map then yes. Otherwise, the agent logs it for refinement later.
- **What is the highest-leverage question?** The one with the highest impact on the map.
- **When do we stop?** When no open question can change the map.

That means the coding agent can park a question like "Do datasets and results live in local JSON files or in a SQLite database?" because the answer changes no boundary.

With a tight system description and decisions based on that system, procedural language shrinks and the value of the skill grows with model intelligence.

And my `boundary model` skills are now my daily driver to go from idea to spec.

[^1]: Meanpowers grouped four skills, `capture`, `shape`, `write-spec`, and `write-plan`, ahead of Superpowers' execution layer. While adapting Ryan Singer's `shaping` skill, I cut the UI diagramming part, moved research spikes into a separate file, and added a log for preferences and trade-offs that did not belong in requirements.
