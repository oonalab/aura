# Contributing to Aura

Thanks for helping. This page is the whole onboarding: toolchain, the loop, the gates CI
runs, and what a good change looks like.

## Toolchain

| Tool | Version | Why |
| --- | --- | --- |
| Node.js | 24 | build, tests, the shadcn CLI |
| pnpm | 10 or newer | the workspace: `core`, `site`, `examples/*` |

## The loop

```sh
pnpm --filter @oona/aura typecheck
pnpm --filter @oona/aura test
pnpm --filter @oona/aura build
pnpm --filter @oona/aura size          # gzip budget per entry
pnpm --filter @oona/aura docs:api      # fails on an undocumented export
pnpm aura:registry                     # builds registry/public/r/*.json
pnpm aura:site                         # all of the above, then the docs site
pnpm aura:check                        # opens the built site in Chromium and Firefox
pnpm aura:css                          # gzip budget per registry item's CSS
pnpm --filter @oona/aura-site preview  # serves it at http://localhost:4173
```

CI runs the same commands as gates. What each one protects, and how to set CI up in
another repository, is on the Contributing page (`site/content/reference/contributing.mdx`).

## Documentation

The documentation is the site in `site/`: a Next.js static export whose pages are MDX and
whose previews run the real registry items. [site/AUTHORING.md](site/AUTHORING.md) is the
full guide: the page kit, the block order for each page type, and the rules.

- **A new page:** add `site/content/<chapter>/<id>.mdx` and an entry in `site/lib/nav.ts`,
  the one source for the sidebar, the pager, search and the Markdown twins.
- **A live preview:** write a component in `site/demos/<chapter>/` and name it in an
  `<Example demo="…">`. The Code tab shows that same file, so preview and code cannot drift.
- **One home per fact:** spring values live on Motion, glass values on Glass, sizes on
  Performance. Other pages link.
- **For coding agents:** the build writes a Markdown twin of every page, `llms.txt` and
  `llms-full.txt` (`site/scripts/llms.mjs`).

## What a good change looks like

- **One part, one item.** A new capability is its own registry item and, if it has an
  engine, its own subpath in `core`. Nobody should pay for a part they did not add.
- **It stays inside its budget.** Add a row to `core/scripts/size-gate.mjs` for a new entry.
  Raising a budget needs a reason in the pull request.
- **It runs without a DOM at import.** No `window`, `document` or `matchMedia` at module
  scope. Server rendering imports every entry.
- **It honours reduced motion and reduced transparency.** State the behaviour in the part's
  doc page.
- **It reads the host's theme.** Use shadcn's variables first; add an `--aura-*` token only
  for something shadcn has no word for.
- **It never reuses a shadcn item name.** Aura restyles stock parts through the theme; it
  does not ship its own `button`.
- **It is documented.** Every export has a doc comment, and every part has a page in `docs/`
  that follows the template in `docs/README.md`.

## Naming

| Thing | Pattern | Example |
| --- | --- | --- |
| npm subpath | `@oona/aura/<part>` | `@oona/aura/agent`, `@oona/aura/actions/thinking`, `@oona/aura/bodies/lines` |
| Registry item | `aura/<part>` (installed as `@oona/aura/<part>`) | `aura/agent` |
| Installed file | `lib/aura/<part>` via an explicit `target` | `src/lib/aura/agent.tsx` |
| CSS variable, utility, keyframes | `aura-` prefix | `--aura-glass-tint`, `aura-glass` |

## Pull requests

Describe the change from the user's side first, then how you verified it. Add a line to
`CHANGELOG.md` under Unreleased.
