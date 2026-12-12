# MERQURY

MERQURY is a personal finance workspace for understanding, organizing, and planning money. It tracks accounts, transactions, budgets, savings goals, and preferences as records inside the application; it does not move funds or process payments.

## Project structure

- `apps/web` — Next.js App Router frontend and authenticated API proxy routes.
- `apps/api` — NestJS API with Prisma and PostgreSQL.

## Run locally

Install dependencies from the repository root with `pnpm install`, then start either application:

```bash
pnpm dev:web
pnpm dev:api
```

Configure the existing environment files for your local setup. The web app continues to read `FINORA_API_URL` for compatibility with existing deployments. PostgreSQL connection settings and the Compose volume are also intentionally retained.

## Checks

```bash
pnpm --filter web lint
pnpm --filter web build
pnpm --filter api lint
pnpm --filter api test
pnpm --filter api test:e2e
pnpm -r build
```

Database contents and Prisma migration history are part of the existing installation; do not reset them as part of a visual or product-name update.
