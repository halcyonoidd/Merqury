# MERQURY API

The MERQURY API is a NestJS application backed by PostgreSQL through Prisma. It provides authenticated, owner-scoped finance data for the web application.

## Local development

From the repository root, install dependencies with `pnpm install`, configure the existing API environment file, and start the API with:

```bash
pnpm dev:api
```

Production startup applies the existing Prisma migrations before starting the service. Keep the database, migration history, Docker Compose volume, and current environment variable names intact when updating the product's presentation.

## Checks

```bash
pnpm --filter api lint
pnpm --filter api test
pnpm --filter api test:e2e
pnpm --filter api build
```
