# Security policy

## Reporting a vulnerability

Use GitHub's private vulnerability reporting on this repository (**Security → Report a
vulnerability**). Do not open a public issue. You will get an acknowledgement within three
business days and a fix or mitigation plan within thirty.

Please include the affected part and version (`@oona/aura`, or a registry item by name), a
reproduction, and the impact as you understand it.

## Supported versions

Only the latest published minor of `@oona/aura` receives fixes. Registry items are source
code in your repository: re-run `npx shadcn add <item>` to take a fix, and review the diff.

## What to know about Aura's surface

- **No network access.** The engines make no requests and load no remote code.
- **No dependencies.** `@oona/aura` has none at runtime, so its supply chain is this
  repository.
- **Registry items are copied code.** The shadcn CLI writes files into your project and may
  edit your global stylesheet. Read what an item installs before adding it from any registry,
  this one included.
- **Text is never injected as HTML.** Engines that write into the page do so through text
  nodes and style properties.
