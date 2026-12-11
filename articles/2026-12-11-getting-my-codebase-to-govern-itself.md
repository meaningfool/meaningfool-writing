---
title: "Getting my codebase to govern itself"
date: 2026-12-11
description: "Using a codebase audit as an eval set for automated checks, and how I now map the automated check stack."
tags: ["ai", "testing"]
topics: ["ai-agents"]
---

# Getting my codebase to govern itself

I just did a massive refactor of VoiceFlare, my Cloudflare-native voice AI runtime project. A great opportunity to improve the codebase. But this time I did not fix the problems right away.

In the past I would have gone directly from **audit → fix**.

But this time, I did it a little differently:

1. **Audit, fix nothing**: identify all existing problems in the codebase.
2. **New checks, fix nothing**: identify & implement control mechanisms, like types, lint rules, or tests, that would have prevented the detected problems. 
3. **Freeze existing debt with ratchets, still fix nothing**: new code fails immediately, and old counts can only go down. 
4. **Fix things**: burn the ratchet counts to zero.

Fixing nothing first is the whole point. Leaving the existing problems untouched turns the audit into an eval set. Before changing a line of code, you can measure what your new checks actually catch.

Even with that feedback, you still make trade-offs. A few isolated issues did not merit a complex or noisy rule, so I left them unchecked and fixed them by hand. And before keeping any rule or burning down a ratchet, I asked two questions:

- Is this rule good in itself, or does it exist because of a code anti-pattern we are trying to keep from misbehaving?
- In other words, can we fix the code structure first and push the control mechanism down the stack?

Lauren Tan (`@poteto` on X) calls this categorically eliminating problems in code rather than catching them in review. In her AI Engineer talk, [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g), she argues that every time you correct an agent, you should turn it into a deterministic check or better API design instead of adding another line to `AGENTS.md`. In a [follow-up post](https://x.com/poteto/status/2130046873268334977), she summed up the approach as pushing agent judgment into determinism so the codebase governs itself.

![Turning an audit into guardrails: 650 of 665 audit instances caught by automated checks, 15 isolated spots fixed by hand](../images/audit-findings-sankey.svg)

## The automated check stack

In the process I learned about testing techniques I did not know before, like property-based testing and mutation testing, and tried semantic linting using decision models like Jev. Here is my updated mental model about automated verification techniques:

![The automated check stack](../images/verification-stack.svg)

- **Code analysis** inspects code without running it. That includes deterministic type checking (for typed languages), static analysis (linting rules that rely on AST - i.e. the parsing of the code) and semantic linting (linting based on non-deterministic rules using decision models such as Jev). 
- **Behavioral testing** tests the code by running it, from isolated unit tests up to integration and end-to-end tests.
- **Property-based testing**: instead of writing test cases, which only cover what you imagine could go wrong, a generator throws randomized inputs at your code and observes whether it misbehaves. As Lauren Tan points out in her talk, these techniques are not new. Coding agents just make them cheap enough to write and maintain.
- **Mutation testing**, a library injects small bugs into production code to check whether your tests catch them. 
