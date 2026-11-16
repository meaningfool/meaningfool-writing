---
title: "Ask for knobs"
date: 2026-11-16
tags: ["ai", "design"]
topics: ["ai-agents"]
---

# Ask for knobs

I spent half a day prompting Claude for a background image. Then I asked Claude to build me an interactive tool.

I wanted a halftone background image for my personal website redesign (I love halftone). I had reference images and a vague idea of what it could look like.

But now I needed Claude to design this background image for me.

![My home page before the redesign (left) and after (right)](../images/ask-for-knobs-home-before-after.jpg)

At first, we iterated directly on images. But the feedback loop felt miserable:

- "decrease the density of dots"
- "tilt this part a bit clockwise"
- "that's too much, a bit less"

![Two ways to iterate on an image with Claude: one at a time by prompting (left), many at once with a tool that has knobs (right)](../images/ask-for-knobs-loops.jpg)

And at some point it clicked. I asked Claude: "give me some knobs". I wanted to tune some parameters myself and see the output change.

Immediately, I could explore a whole part of the design space on my own: the part opened up by the parameters we had chosen.

But I only had a vague idea of which parameters to choose. Claude made the first proposal. Then, instead of iterating on the images themselves as we did at first, we iterated on the tool and its set of parameters.

![The tuner on the stacked home: sliders for the background, the pattern and the corner, and a Copy values button to paste my settings back to Claude](../images/ask-for-knobs-tuner.jpg)

## New mental models

What was new *for me* in this experience was thinking "tool" rather than "result". Jack Cheng calls these tools "jigs" in [Designing With AI? Make a Jig](https://every.to/p/designing-with-ai-make-a-jig).

A second mental shift was building software I'll probably never use again. Thinking of software as disposable is a consequential change of mental model, one Geoffrey Litt described back in 2023 in [Malleable software in the age of LLMs](https://www.geoffreylitt.com/2023/03/25/llm-end-user-programming).

I made two such "jigs" that you can try at [meaningfool.net/apps](https://meaningfool.net/apps/).

- Halftone Pattern Studio for my background image.
- Halftone Painter for the "mini-map" illustration.

<video src="/images/ask-for-knobs-apps.mp4" controls width="100%"></video>
