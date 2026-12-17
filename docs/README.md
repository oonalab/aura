# Aura documentation

The documentation is a site, not this folder. Its pages are MDX with live previews that run
the real parts, so they do not read well as plain files on GitHub.

- **Read it:** from the repository root, `pnpm build:site`, then
  `pnpm --filter @oona/aura-site preview` and open http://localhost:4173.
- **Edit it:** pages are in [`../site/content/`](../site/content), one folder per chapter:
  Start, The Agent, Foundations, Components, Patterns, Reference. The structure is in
  [`../site/lib/nav.ts`](../site/lib/nav.ts).
- **Write for it:** [`../site/AUTHORING.md`](../site/AUTHORING.md) has the page kit, the
  block order for each page type, and the rules every page follows.
- **For coding agents:** the built site serves `llms.txt`, `llms-full.txt` and a Markdown
  twin of every page at `/<page>.md`.

`api/` in this folder is the generated API reference (`pnpm --filter @oona/aura docs:api`).
The site serves it under `/api/reference/`.
