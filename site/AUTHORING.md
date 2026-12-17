# Writing a page

The whole guide for writing a page on Aura's docs site. Read it once, then copy one of the two
reference pages:

- **Part page:** `content/agent/agent.mdx` (served at `/agent/`)
- **Pattern page:** `content/patterns/chat-reply.mdx` (served at `/chat-reply/`)

## Run it

From the repository root:

```sh
pnpm aura:build && pnpm aura:registry      # once: the engine and the registry JSON
pnpm --filter @oona/aura-site dev          # http://localhost:4174
pnpm --filter @oona/aura-site build        # static export to packages/aura/site/dist
pnpm --filter @oona/aura-site preview      # serve dist/ on http://localhost:4173
```

`dev` and `build` run `scripts/prepare.mjs` first. It generates the registry CSS, copies the
registry's React parts to `lib/aura/`, and writes the props tables. Never edit those files;
they are git-ignored and rewritten on every run. A new MDX file needs no registration, but
restart `dev` after you add a demo file.

## Where files go

| What | Where | Rule |
| --- | --- | --- |
| A page | `content/<chapter>/<id>.mdx` | `<chapter>` and `<id>` exactly as in `lib/nav.ts`. The URL is `/<id>/`. |
| A demo | `demos/<chapter>/<name>.tsx` | One default-exported component. One idea per file. |
| Navigation | `lib/nav.ts` | Already lists all 39 pages. Change it only if the page plan changes. |

Chapter ids: `start`, `agent`, `foundations`, `components`, `patterns`, `reference`.

A page in the nav with no MDX file renders its title, summary and "This page is being
written", so every link works before its page exists.

## A page file

```mdx
export const metadata = {
  title: "Meter",
  summary: "A bar for a value in a range.",
};

<Stage demo="components/meter-stage" caption="What to try." />

One short paragraph: what it is and why it exists.

## Install

<Install item="meter" />
```

- `metadata.title` and `summary` should match `lib/nav.ts`. The page header (chapter label,
  h1, summary) is rendered for you: **do not write an `#` heading**.
- Sections are `##` headings. `###` only for a sub-part of a section. Both are listed in
  "On this page" and in search.
- Every kit component is available without an import.
- Internal links are site paths with a trailing slash: `[Light](/light/)`,
  `[the springs](/motion/#springs)`.

## Demos

A demo is a normal React client component that a reader could paste into their own app.

```tsx
"use client";

import { thinking } from "@oona/aura/actions/thinking";
import { AuraAgent } from "@/lib/aura/agent";

const ACTIONS = [thinking] as const;

export default function Sizes() {
  return <AuraAgent size={64} actions={ACTIONS} action="thinking" />;
}
```

Rules, because the file's text is shown as the Example's code:

- **Import only what a reader has.** `@/lib/aura/<file>` (the registry parts, where
  `npx shadcn add` puts them), `@oona/aura/...` (the engine), `@/components/ui/...` (stock
  shadcn: button, tabs, dialog, command, sheet, tooltip, separator, switch, slider),
  `lucide-react`, `react`. Never import from `@/components/kit` in an Example demo.
  Playground demos are the one exception (see below).
- **Module constants** for `actions` arrays and paints (`const PAINT = meaning()`). A new
  array or paint on every render rebuilds the agent.
- **Tailwind utilities and Aura utilities only** (`aura-panel`, `aura-raised`, `aura-label`,
  `aura-num`, `aura-glass`, `aura-enter`, ...). No inline colours, no new CSS.
- **Short.** Under about 60 lines, so the Code tab reads in one screen. Comments explain the
  one thing to notice, not the syntax.
- **Accessible.** Real buttons, `aria-label` where there is no visible text, a live region
  for state that changes.
- Timers and listeners are cleaned up in the effect's return.

The registry parts in `lib/aura/` are the real items, and `app/aura.generated.css` is the
registry's real CSS, so every preview runs the real springs. Nothing on the site re-creates
an Aura style by hand.

## The kit

Every block a page is made of. All are in `components/kit/`.

### `<Stage>`

The live area that opens every page. Always the first block.

```mdx
<Stage demo="agent/stage" minHeight={460} caption="Click the agent to step through its actions." />
```

| Prop | Default | |
| --- | --- | --- |
| `demo` | | `demos/<chapter>/<name>`, rendered inside. |
| `minHeight` | `420` | px. |
| `caption` | | One line under the stage: what to try. |
| `className` | | Layout overrides for the panel, e.g. `place-items-stretch justify-items-center` for a full-width scene. |

Children work too (`<Stage><MyThing /></Stage>`), but prefer `demo`. Agents pause
themselves off screen; a stage costs nothing while scrolled away.

### `<Install>`

```mdx
<Install item="agent" />
<Install />
```

Tabs for npm, pnpm, yarn and bun, always one spelling:
`npx shadcn@latest add @oona/aura/<item>`, or bare `@oona/aura` (the theme) with no `item`.
`item` is the registry item without its `aura/` prefix: `agent`, `work`, `chat-parts`,
`lights`, `surfaces`, `controls`, ... The reader's package manager is remembered site-wide.

### Code fences

````mdx
```tsx title="reply-status.tsx" {3,5-6}
...
```
````

- Language after the fence (`tsx`, `ts`, `css`, `sh`, `json`); none means plain text.
- `title="..."` adds a file-name bar.
- `{3,5-6}` marks lines; use it for **the key line**, not decoration.
- The copy button is always visible. Light and dark themes switch with the page.

### `<Example>`

One idea per block: a title, one sentence, Preview and Code tabs.

```mdx
<Example
  title="Sizes"
  demo="agent/sizes"
  description="Set `size`; never scale the agent with CSS."
  minHeight={280}
/>
```

| Prop | Default | |
| --- | --- | --- |
| `title` | | A few words. Becomes an h3 in "On this page". |
| `demo` | | Required. Preview **and** code come from this one file. |
| `description` | | One sentence. `backticks` become inline code. |
| `minHeight` | `240` | px of the preview. |
| `previewClassName` | | Classes for the preview panel. |

How it works: `lib/mdx/remark-demos.mjs` imports the demo file and places it inside the
element; `Example` reads the same file at build time and highlights it. Preview and code
cannot drift. A missing demo fails the build with its path. Never write `children` for an
Example by hand.

Put the examples under one `## Examples` heading (Part pages) or `## Variations` (Pattern
pages). A short table or paragraph may follow an Example when it adds a fact about that one
idea (see "Sizes" on the Agent page).

### `<Playground>`

```mdx
## Playground

<Playground demo="agent/playground" />
```

The demo builds the playground from `@/components/kit/playground-frame`:

```tsx
import { ChoiceControl, PlaygroundFrame, SegmentedControl, SliderControl, SwitchControl } from "@/components/kit/playground-frame";

<PlaygroundFrame
  stage={<AuraAgent ... />}
  controls={<>
    <SegmentedControl label="Body" options={[["sphere", "Sphere"], ["lines", "Lines"]]} value={body} onChange={setBody} />
    <ChoiceControl label="Action" options={names.map((n) => [n, n] as const)} value={action} onChange={setAction} />
    <SliderControl label="Fluid" min={0} max={1} step={0.05} value={fluid} format={(v) => v.toFixed(2)} onChange={setFluid} />
    <SwitchControl label="Still" checked={still} onChange={setStill} />
  </>}
  code={codeFor(state)}
/>
```

- `SegmentedControl`: two to four options (Aura's sliding segmented thumb).
- `ChoiceControl`: many options, as wrapping chips.
- `SliderControl`: a number; `format` sets the value shown beside the label.
- `SwitchControl`: on or off, with `aura-switch`.
- `code` is a string your demo builds from its state: the smallest snippet that reproduces
  the stage. It is highlighted in the browser and copyable. Copy `codeFor` in
  `demos/agent/playground.tsx`.

### `<Props>`

```mdx
<Props of="AuraAgent" defaults={{ body: "sphere" }} omit={["className"]} />
```

Generated from the registry component's TypeScript and JSDoc (`lib/props.generated.json`).
`of` is the export name: `AuraAgent`, `AuraMeter`, `AuraNumber`, `AuraStat`,
`AuraWork`, `AuraBars`, `AuraAxis`, `AuraDelta`, `AuraHeat`, `AuraThread`, `AuraMessage`,
`AuraPrompt`. Use `defaults` only where the code computes a default the generator cannot
read. To change a description, change the JSDoc in `registry/items`, not the page. For a
CSS-only part, write a Markdown table of its utilities and variables instead.

### `<Fallbacks>` and `<Fallback>`

The "Accessibility and fallbacks" section, the same on every page.

```mdx
## Accessibility and fallbacks

<Fallbacks>
  <Fallback for="motion">One still frame per action.</Fallback>
  <Fallback for="reader">Decorative by default: the wrapper is `aria-hidden`.</Fallback>
</Fallbacks>
```

`for` is one of `motion`, `reader`, `keyboard`, `server`, `transparency`, `contrast`. Rows
always render in that order whatever order you write them. Include only the rows that apply.
Markdown works inside. One or two sentences each; the full picture lives on
[Accessibility](/accessibility/).

### `<Related>`

```mdx
## Related

<Related ids={["actions", "presence", "chat-reply"]} />
```

Link cards from nav ids. Two to four. An unknown id fails the build.

### `<Steps>` and `<Step>`

```mdx
<Steps>
<Step title="Drive the action from stream state">

Prose, then only the code this step adds.

```tsx
setPhase("writing");
```

</Step>
</Steps>
```

Leave a blank line after `<Step ...>` and before `</Step>` so the inside is Markdown. Step
titles are short imperatives. They are not in "On this page"; the `##` above them is.

### `<Source>`

```mdx
## Full code

<Source demo="patterns/chat-reply" />
```

A demo file's whole text with no preview: a pattern's "Full code". Use the same demo the
page's Stage runs.

### Plain Markdown

Paragraphs, lists, tables, `inline code`, links, `**bold**` and `> quotes` are styled for you.
Tables scroll sideways inside themselves on phones. No HTML, no `className` in prose.

## Page types and block order

Every page of a type has the same sections in the same order. Skip a block only when it
genuinely does not apply; never reorder.

| Type | Chapters | Blocks, in order |
| --- | --- | --- |
| **Guide** | Start | Result (`Stage`, if there is something to see) · Steps (`## ...` + `<Steps>`) · Code · Next (`## Next` + `<Related>`) |
| **Part** | The Agent, Components | `Stage` · intro paragraph · `## Install` · `## Usage` · `## Examples` · `## Playground` · `## Props` · `## Accessibility and fallbacks` · `## Related` |
| **Foundation** | Foundations | `Stage` · `## Install` · `## Tokens` (tables) · `## Examples` · `## Rule` (the one rule, stated once) · `## Related` |
| **Pattern** | Patterns | `Stage` (the full working scene) · `## What is in it` · `## Build it` (`<Steps>`, 3 to 5) · `## Full code` (`<Source>`) · `## Variations` (`<Example>`s) · `## Related` |
| **Reference** | Reference | One summary paragraph · tables (`##` per table) |

Each page's type is in `lib/nav.ts`. The blocks each page needs are listed in the site
blueprint; follow it.

## Page rules

1. **Opens alive.** The first block is the real part, running, in a small product surface.
   Rendered from the registry item itself, so the springs are the real springs.
2. **One idea per example.** Every example is its own block with a title, a preview and its
   code. No block shows five things.
3. **One home per fact.** Spring values live on Motion, glass values on Glass, sizes and
   budgets on Performance, the colour rule on Light. Other pages link; they do not repeat.
4. **Same order every time.** The block order above. Readers learn it once.
5. **Code you can trust.** Real source for every example, the key line marked, copy always
   visible.
6. **Quiet chrome.** The page is monochrome; the live stage is the only thing that moves.
   Colour appears only where it means something (see Light).

## Voice

- Short sentences, active voice, British spelling (colour, behaviour).
- Say what to do and why in one line each. No "simply", no "just", no marketing.
- Name things by what the reader types: `AuraAgent`, `aura-panel`, `@oona/aura/paints`.
- Prose that is still true in `packages/aura/docs/*.md` may be ported; check every claim
  against the code in `core/` and `registry/` first.

## Before you hand a page back

- `pnpm --filter @oona/aura-site build` passes.
- The page works at 390 px and at desktop, light and dark, with no sideways scroll.
- Every Example's Code tab shows the file that runs in its Preview.
- No `#` heading, no hand-written colours, no imports from the kit in Example demos.
