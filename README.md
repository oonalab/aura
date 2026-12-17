# Aura

Aura is a design system for interfaces where a person and an AI agent share the screen. It
extends [shadcn/ui](https://ui.shadcn.com): parts install through the shadcn CLI, take your
theme, and land in your repository as code you own.

> **Status: pre-release.** Aura is being built inside Orbi, its first product, one slice at a
> time. Nothing is published to npm or to a public registry yet.

## What is here

| Part | Install | What it is |
| --- | --- | --- |
| Theme | `npx shadcn@latest add @oona/aura` | Four spring easings with their durations and the `aura-glass` utilities, merged into your `globals.css`. Adds no colours; Aura reads your shadcn variables. |
| Agent | `npx shadcn@latest add @oona/aura/agent` | One agent that morphs between nineteen actions, in three bodies (dotted sphere, lines, dotted lines). Server-rendered as an SVG still, drawn on a canvas once mounted. |
| Presence and co-creation | `import … from "@oona/aura/presence"` | The agent travels to something on screen, works there and hands back; a person and the agent share a surface. |
| Foundations | `npx shadcn@latest add @oona/aura/surfaces` | Surfaces, type, lights, beam, gradients, field, enter, scroll edge, glass touch, glass morph and co-creation, each its own item. |
| Components | `npx shadcn@latest add @oona/aura/work` | Controls, meter, number, stat, work, charts and chat parts. |
| Engines | installed for you as `@oona/aura` | Framework-free TypeScript with no dependencies. Import a subpath to load only what you use: `@oona/aura/agent`, `@oona/aura/actions/thinking`, `@oona/aura/motion`. |

The registry holds twenty-one items. The documentation site lists every one on its
Introduction page, explains the choices behind them on its Principles page, and lists sizes
on its Performance page.

## Install

Aura needs a shadcn project on Tailwind CSS v4.

1. Point the CLI at the registry, once, in `components.json`:

   ```json
   {
     "registries": {
       "@oona": "https://<registry-host>/r/{name}.json"
     }
   }
   ```

   The public host is not live yet. Inside this repository, build the registry and install
   from disk instead; see the Installation page
   (`site/content/start/installation.mdx`).

2. Add the theme, then only the parts you use:

   ```sh
   npx shadcn@latest add @oona/aura
   ```

## Principles

- **The interface is quiet so the agent can be the one thing that moves.**
- **It takes your theme.** Aura reads `--foreground`, `--primary`, `--border` and `--radius`
  before any token of its own.
- **Small by default.** CSS first, script only where CSS cannot do it, every part its own
  registry item, every engine entry under a size budget that CI enforces.
- **It renders everywhere.** No DOM access at import time; server, static and client
  rendering share one contract.
- **It degrades honestly.** Reduced motion keeps every end state; reduced transparency turns
  glass solid.

## Documentation

The documentation is a site with live previews that run the real parts. Run it locally:

```sh
pnpm aura:site                          # engine, registry, API reference, then the site
pnpm --filter @oona/aura-site preview   # http://localhost:4173
pnpm --filter @oona/aura-site dev       # http://localhost:4174, with hot reload
```

Pages are MDX in `site/content/<chapter>/`; see [docs/README.md](docs/README.md). The API
reference is generated from the source with `pnpm --filter @oona/aura docs:api`.

## Repository layout

```
packages/aura/
  core/       @oona/aura, the engines (TypeScript, no dependencies)
  registry/   registry.json and the items the shadcn CLI installs
  docs/       a pointer to the site, and the generated API reference
  site/       the documentation site (Next.js static export, MDX), with live previews
  examples/   a plain HTML page and a Next.js app that use Aura as a consumer would
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Security reports: [SECURITY.md](SECURITY.md).

## Licence

Apache-2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
