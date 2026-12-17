# Changelog

All notable changes to Aura are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow
[Semantic Versioning](https://semver.org/). The npm package `@oona/aura` and the registry
items share one version.

## [Unreleased]

Nothing has been released yet. This is the whole of what exists now.

### Changed

- `aura/type`: `aura-label` is now the app's sans in sentence case (12 px, weight 500, muted,
  no added tracking, no `text-transform`). It was mono capitals at 0.14em. Mono is kept for
  numbers only (`aura-num`).

### Added

#### Engines (`@oona/aura`)

- `@oona/aura/motion`: `spring()`, a spring solved from duration and bounce into a CSS
  `linear()` easing, a `cubic-bezier()` fallback, and stiffness and damping. Re-exported from
  `@oona/aura`.
- `@oona/aura/agent`: `createAgent()`, a body on a canvas that morphs between actions, shares
  one frame loop, pauses off screen and has `destroy()`; `still()`, the same frame as an SVG
  string for server rendering. The built-in `resting` action and `sphere` body.
- `@oona/aura/actions/<name>`: eighteen actions beside the built-in `resting`: `listening`,
  `speaking`, `recording`, `thinking`, `planning`, `organizing`, `searching`, `researching`,
  `analyzing`, `summarizing`, `writing`, `editing`, `creating`, `working`, `connecting`,
  `waiting`, `done`, `stuck`.
- `@oona/aura/actions/ring`: ring-shaped `listening`, `speaking` and `thinking`, for voice
  mode. Same names as the wave-shaped actions, so `meaning()` and `announce` work unchanged.
  On `lines` and `dottedLines` each line is a loose loop and `level` pulls the loops apart; on
  the sphere the ball swells with `level`. Aura never opens a microphone; the app passes
  `level`.
- `@oona/aura/bodies/*`: `lines` and `dottedLines`, beside the built-in `sphere`; a `lines`
  option (1 up to 6, 9 or 12 by size) and a `fluid` option on every body.
- `@oona/aura/paints`: `gradient()` and `meaning()`, colour for the agent as a paint applied
  after the ink frame, and the `MARKS` and `MEANING` maps. In `meaning()`, `waiting` carries
  no light (the agent stays ink while it waits; the surface that asks breathes), `recording`
  is cyan, and coral means stuck only.
- `@oona/aura/paints/glow`: `glow()`, the agent drawn as light: a white-hot core, a body that
  runs the spectrum round by angle, and a frame copied into a `bloom` canvas for CSS to blur
  into the halo. Falls back to a linear gradient where canvas has no `createConicGradient()`.
- `@oona/aura/presence`: `createTraveller()`, a spring mover that can follow a moving target
  and be interrupted, and `grow()`, which reveals a surface out of a point.
- `@oona/aura/presence/moves`: `write` (the agent as the caret), `dock` and `bite` (an edge
  bends to hold it), `retreat`, `spawn` (empty rows in the pending fill, then substance) and
  `handOff`.
- `@oona/aura/cocreate`: `notice`, `carry`, `arrange` and `suggest` (the agent continues your
  sentence; Tab keeps, Escape dismisses).
- `@oona/aura/glass`: `light()` and `morph()`, the script halves of `aura-light` and
  `aura-morph`.
- `@oona/aura/reflow`: `reflow()`, a list settles when it changes.
- `@oona/aura/announce`: `label()` and `announce()`, words for what the agent does.

#### Registry (twenty-one items)

- `aura`, the theme: four spring easings with their durations, and four glass utilities
  (`aura-glass-thin`, `aura-glass`, `aura-glass-thick`, `aura-glass-clear`) that turn solid
  under reduced transparency or more contrast, and rise to a 92% fill where
  `backdrop-filter` is missing.
- Foundations: `aura/surfaces` (depth by fill on shadcn's variables, the shape scale, two
  materials, the media world), `aura/type` (`aura-label`, `aura-num`), `aura/lights` (seven
  lights with mark and ink steps for both schemes, `--aura-warm`, the bloom dial, `aura-glow`
  and `aura-edge`), `aura/beam` (`aura-beam` with `data-busy`; `data-beam="line"`,
  `"breathe"` and `"still"`; `data-strength` and `--aura-beam`; `data-aura-light` for one
  light), `aura/gradients` (five named gradients, blended `in oklch`, and `aura-lit-text`),
  `aura/field` (vivid and quiet) and `aura/enter` (`aura-enter`, `aura-stack`).
- Glass in motion: `aura/scroll-edge`, `aura/glass-touch` (`aura-press`, `aura-light`) and
  `aura/glass-morph` (`aura-morph`).
- `aura/controls`: `aura-seg`, `aura-switch`, `aura-lens`, `animate-aura-pop-in` and
  `animate-aura-pop-out`, for stock shadcn components.
- `aura/cocreate`: `aura-owner-text`, for suggested text inside a paragraph. A whole surface
  the agent offers wears the breathing beam instead.
- `aura/agent`: `AuraAgent` and `AuraAgentProvider` (app-wide body, lines, paint, fluid and
  bloom). `bloom` adds a blurred halo layer for the `glow` paint, scaled by `--aura-bloom` and
  hidden in forced-colours mode.
- `aura/number`: `AuraNumber`, rolling digits; a string `value` is shown as written.
- `aura/stat`: `AuraStat`, a label, a rolling number and a verdict in plain words. The number
  stays ink; while the agent is still reading it, put `AuraWork` in `children`.
- `aura/meter`: `AuraMeter`, a bar for a real, measured fraction (an upload, an export). It is
  always ink; agent work never gets a meter.
- `aura/section-nav`: `AuraSectionNav` and `useSectionScrollSpy`, a long page's section nav.
  A sticky rail on a wide container, a sticky glass row of jump pills on a narrow one, switched
  by the nav's own container; the section being read is marked and every `id` inside clears
  the sticky chrome when scrolled to.
- `aura/page-nav`: `AuraPageNav`, a rail of links between sibling pages.
- `aura/work`: `AuraWork`, loading and progress as one part at four zooms (`pulse`, `line`,
  `thought`, `trace`, or `auto`, which shows nothing for the first 300 ms). While `waiting` or
  `stopped` it carries the ask: `say` is the question or the reason and `children` the
  answers. Also `aura-pending`, a dotted fill that holds any waiting element at its size.
- `aura/charts`: `AuraBars` (usual band, baseline, predicted range, `names` and `format` for
  keyboard-reachable bars with tooltips), `AuraAxis`, `AuraDelta` and `AuraHeat`. Drawn grey
  first: `lit` and `hot` mark only what the agent is pointing at, a prediction is the agent's
  estimate and is dashed, and the delta is ink (above in full ink, below in muted ink, the
  direction always in `text`).
- `aura/chat-parts`: `AuraThread`, `AuraMessage` and `AuraPrompt`.

#### Documentation and tooling

- The documentation site (`site/`), built to static files: Start (Introduction, Principles,
  Installation, Your first agent, Theming), The Agent (Agent, Actions, Presence,
  Co-creation), Foundations (Colour, Light, Field, Surfaces, Glass, Type and shape, Motion,
  Status, Loading and progress), Components (Overview, Controls, Meter, Number, Stat, Work,
  Charts, Chat parts), Patterns (Chat reply, Voice mode, Agent on a canvas, Co-editing,
  Dashboard, Glass toolbar) and Reference (API, Server rendering, Performance, Browser
  support, Accessibility, Contributing). Principles explains why Aura is designed this way.
- A generated API reference that fails on any undocumented export; `llms.txt`.
- Examples: `examples/static-html` and `examples/next-ssr` (every component server-rendered
  at `/parts`, a composed screen at `/home`), built in CI.
- Size budgets per engine entry and per registry item's CSS, enforced in CI
  (`pnpm --filter @oona/aura size`, `pnpm aura:css`).
- A browser check of the docs site (`pnpm aura:check`): every page in light, dark, reduced
  motion, forced colours and at phone width, plus the live previews, in Chromium and Firefox.
- A unit test that recomputes the palette's contrast and colour-blind claims from the
  registry.
