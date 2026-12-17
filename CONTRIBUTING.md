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
pnpm typecheck
pnpm test
pnpm build
pnpm --filter @oona/aura size          # gzip budget per entry
pnpm --filter @oona/aura docs:api      # fails on an undocumented export
pnpm build:registry                    # builds registry/public/r/*.json
pnpm build:site                        # all of the above, then the docs site
pnpm check:site                        # opens the built site in Chromium and Firefox
pnpm check:css                         # gzip budget per registry item's CSS
pnpm check:package                     # packs the npm tarball and imports every entry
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
- **It is documented.** Every export has a doc comment, and every part has a page on the site
  that follows [site/AUTHORING.md](site/AUTHORING.md).

## Naming

| Thing | Pattern | Example |
| --- | --- | --- |
| npm subpath | `@oona/aura/<part>` | `@oona/aura/agent`, `@oona/aura/actions/thinking`, `@oona/aura/bodies/lines` |
| Registry item | `aura/<part>` (installed as `@oona/aura/<part>`) | `aura/agent` |
| Installed file | `lib/aura/<part>` via an explicit `target` | `src/lib/aura/agent.tsx` |
| CSS variable, utility, keyframes | `aura-` prefix | `--aura-glass-tint`, `aura-glass` |

## Pull requests

- Describe the change from the user's side first, then how you verified it.
- **The PR title is a [Conventional Commit](https://www.conventionalcommits.org/)**:
  `type(optional-scope): summary`. PRs are squash-merged, so the title becomes the commit on
  `main`, and that commit decides the next version and becomes the changelog line. The
  `PR title` check enforces the format (`scripts/check-pr-title.sh`).
- Do not edit `CHANGELOG.md` or any version number; the release automation owns both.

| Title starts with | Changelog section | Version bump below 1.0 | From 1.0 on |
| --- | --- | --- | --- |
| `fix:` | Bug Fixes | patch | patch |
| `feat:` | Features | patch | minor |
| `feat!:`, `fix!:` or a `BREAKING CHANGE:` footer | Breaking Changes | minor | major |
| `perf:`, `revert:` | listed | patch | patch |
| `docs:`, `refactor:`, `test:`, `build:`, `ci:`, `chore:` | hidden | none | none |

## Releasing

Releases are cut by `.github/workflows/release.yml`, using
[release-please](https://github.com/googleapis/release-please) and npm
[trusted publishing](https://docs.npmjs.com/trusted-publishers). After the first release,
nobody runs `npm publish` by hand, and no npm token is stored.

1. **Merge PRs to `main`.** After each merge that calls for a release, the workflow opens or
   updates one pull request titled `chore(main): release <version>`, with the next version and
   the new changelog entry.
2. **Review that Release PR.** It bumps `core/package.json` and
   `.release-please-manifest.json`, and adds the entry to `CHANGELOG.md`. Leave it open to
   batch more changes into one release.
3. **Merge it to ship.** The workflow tags `v<version>`, creates the GitHub release, runs
   every CI gate and publishes `@oona/aura` to npm with a provenance attestation.

Three things to know:

- Pull requests opened by the workflow's own token do not start other workflows, so the
  Release PR may show no CI checks. The gates run after the merge and before the publish; a
  failure there stops the publish and leaves the tag in place. Fix forward with a new PR.
- The docs site and the registry JSON are published from `main` after every merge, not at a
  release. If a registry item needs a new engine export, release the engine first.
- To force a version, add a `Release-As: 1.0.0` footer to a commit on `main`.

### One-time setup

Before the first merge to `main`:

- **GitHub** → Settings → Pages: source "GitHub Actions".
- **GitHub** → Settings → Actions → General → Workflow permissions: allow GitHub Actions to
  create and approve pull requests.
- **GitHub** → Settings → General → Pull Requests: allow squash merging only, with the
  default commit message set to the pull request title.
- **GitHub** → Settings → Security: turn on private vulnerability reporting.

Trusted publishing is attached to a package that already exists, so 0.1.0 is published by
hand, from an up-to-date `main`, once the docs site is live:

```sh
pnpm install && pnpm build && pnpm check:package
(cd core && npm login && npm publish --access public)   # a member of the `oona` npm org
git tag v0.1.0 && git push origin v0.1.0                # the baseline release-please counts from
gh release create v0.1.0 --title v0.1.0 --notes "First release. See CHANGELOG.md."
```

Then on **npmjs.com** → the package → Settings → Trusted Publisher → GitHub Actions:
organization `oonalab`, repository `aura`, workflow filename `release.yml`.
