# MERQURY Web

The MERQURY web application uses Next.js App Router, React, and Tailwind CSS. Shared layout and brand components live in `components/`; route-specific pages live in `app/`.

## Local development

From the repository root, install dependencies with `pnpm install`, configure the existing web environment file, then use:

```bash
pnpm dev:web
```

The frontend intentionally retains `FINORA_API_URL` and the existing `finora_*` cookies so deployed API configuration and authenticated sessions continue to work after the visual rebrand.

## Validation

```bash
pnpm --filter web lint
pnpm --filter web build
```

The browser icon and metadata are defined in `app/`. Dark mode uses MERQURY's Obsidian, Graphite, Emerald, and Platinum palette; the existing light and system appearance options remain available.
