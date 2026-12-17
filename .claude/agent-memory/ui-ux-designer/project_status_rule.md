---
name: project-status-rule
description: Aura "status is the beam, or a badge" rule (2026-12-03): capsule + aura-owner removed, beam still/coral, AuraWork ask slot (children), Status foundation page; uncommitted
metadata:
  type: project
---

Approved 2026-12-03 and built uncommitted in `packages/aura`: anything that is the agent's or
needs the person wears the beam (turning = working, `aura-edge` = landed, `breathe` = offers/asks,
`still` + `data-aura-light="coral"` = stuck); everything else is a plain badge (shadcn `Badge`).
`AuraWork` carries the words: in `waiting`/`stopped` its `children` are the answer buttons.

**Why:** the user rejected status pills (capsule) and the dashed `aura-owner` outline as labels that
carry no question, reason or way forward.

**How to apply:**
- Never reintroduce a lit status pill or ownership outline; settled facts are a neutral badge.
- Limits the user accepted: no turning beam on list rows (mark + line only); several asks breathe in
  step at quiet strength; beam never carries meaning alone; publish/spend asks open a confirm step.
- `aura-owner-text` survives for inline suggested text only.
- The site has no `components/ui/badge.tsx`; demos draw a bordered label and docs name shadcn's Badge.
- Related: [[project-beam-v2-work]].
