# AGENTS.md

Backend NestJS 12 de **Le Baol Service**. Les règles de `.cursor/rules/` priment sur les skills NestJS installés dans `.agents/skills/` et `.claude/skills/` quand ils divergent.

## Stack de ce dépôt

- ESM uniquement. Les imports relatifs finissent par `.js`. `import.meta.dirname`, pas `__dirname`.
- Tests : **Jest** + Supertest (`pnpm test`, `pnpm test:e2e`). Les mocks sont `jest.fn()`, pas `vi.fn()`.
- Lint : **ESLint**. Prettier pour le format. Commits : Conventional Commits (commitlint + husky).
- Validation HTTP : `class-validator` et `class-transformer`, comme imposé par le cahier des charges.
- Config : `@nestjs/config` + schéma Zod dans `src/config/env.schema.ts`. Pas de valeur métier en dur.
- Pas de `@nestjs/observe`. La journalisation passera par `LoggerPort`.
- Ports et adaptateurs : ne pas brancher un SDK (Cloudinary, Wave, TypeORM, argon2) dans `domain/` ou `application/`.
- PostgreSQL, UUID `gen_random_uuid()`, migrations TypeORM, jamais `synchronize: true`.

## Démarrage

`src/main.ts` construit l'application et appelle `configureApp`. Les pipes, le préfixe et Swagger sont dans `src/bootstrap/configure-app.ts`, pas seulement dans `main.ts`, pour que les tests e2e les appliquent aussi.

Les variables sont dans `.env` (voir `.env.example`). Les tests chargent `.env.test`.
