---
name: project-beam-v2-work
description: Aura beam v2 (three depths, line/breathe kinds, strength) and the AuraWork part + aura-pending fill, built 2026-12-03, uncommitted, no live browser pass of the site
metadata:
  type: project
---

Beam v2 and `aura/work` were built on 2026-12-03 in `packages/aura`, uncommitted. The CSS was checked
in headless Chrome against static pages made from the real registry CSS. The docs site was never run
in a browser.

**Why:** these were approved designs from the user's "Light and Work" sketches. Loading and progress are
treated as one thing at four zooms (pulse, line, thought, trace). The old ring part and `aura-voice` were
removed. Voice input is now `aura-beam data-beam="line" data-busy` with `--aura-level`.

**How to apply:**
- `registry/registry.json` is shared with parallel agents. Edit one item's text at a time (splice by name).
  Never re-serialise the whole file.
- The beam uses both pseudo-elements. `::before` holds the spill and bloom (blur, then a multi-layer mask).
  `::after` holds the hairline and head.
- Related: [[aura-css-gotchas]] (shadcn CLI: keyframes need an `--animate-*` token, no selectors inside
  at-rules in `@utility`, no `position` in utilities).
