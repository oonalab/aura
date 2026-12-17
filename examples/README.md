# Examples

Two small projects that use Aura the way a consumer would. Both are built in CI.

| Example | Shows | Run |
| --- | --- | --- |
| [`static-html`](static-html) | A plain HTML page. `still()` writes the agent into the markup at build time; one module script swaps in the live canvas. No framework, no bundler. | `pnpm --filter @oona/aura-example-static-html start`, then open `http://localhost:4174` |
| [`next-ssr`](next-ssr) | Next.js App Router. A server component calls `still()` for a static mark with no client script, and a client component uses `AuraAgent`, whose still is in the server response. `/parts` renders every Aura component on the server; `/home` is a composed screen (stat tiles, a chart, a conversation) with one client island. | `pnpm --filter @oona/aura-example-next-ssr dev`, then open `http://localhost:4175` |

In both, view the page source: the agent is inline SVG in the HTML before any script runs.

## Notes

- `next-ssr` copies every component from the registry source into `lib/aura/` before it runs,
  and writes the registry's styles there as plain CSS (`lib/aura/aura.css`), because the
  example does not run Tailwind. Neither is committed. In a real project the shadcn CLI does
  both.
- `next-ssr` builds with `--webpack`. Inside this monorepo Turbopack treats the repository
  root as the project root and picks up the host application's files; a standalone project
  does not need the flag.
- `static-html` copies the engine next to the page. On a real site, import it from a
  versioned CDN URL instead.
