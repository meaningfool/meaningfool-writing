# Living my best poteto life: X post

Draft for X (Premium long post). No links inside the main post: links go in the first reply.

Formatting note: X Premium supports native **Bold** in the web composer (`Cmd+B` / `Ctrl+B`), not literal `**` Markdown asterisks. Apply native Bold to the marked spans below when pasting into X (avoid Unicode fake-bold characters, which break search and screen readers).

## X (EN)

Media: attach `_draft/audit-findings-sankey.png` (high-DPI export of `images/audit-findings-sankey.svg`). First 257 characters show above "Show more".

```text
Living my best @poteto life: getting my codebase to govern itself.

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

In the process I learned about testing techniques I did not know before, like property-based testing and mutation testing, and tried semantic linting using decision models like Jev.
```

## First reply

```text
Lauren Tan's AI Engineer talk, "All Code Is Slop (Except Mine)": https://www.youtube.com/watch?v=O_zcc6Xl12g

Her post on pushing agent judgment into determinism: https://x.com/poteto/status/2130046873268334977

Full article with my updated map of the automated check stack: https://meaningfool.net/articles/getting-my-codebase-to-govern-itself/
```
