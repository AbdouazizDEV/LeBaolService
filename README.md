# Le Baol Service — backend

API NestJS de la plateforme de placement de personnel de maison (Gounass, Sénégal). Ce dépôt est le backend. Les frontends `baol-frontend` et `baol-backoffice` consommeront `/api/v1`.

Étape en cours : authentification (P1). Le socle (configuration, Docker) est en place.

## Prérequis

- Node.js 22+
- pnpm 10
- Docker et Docker Compose

## Installation

```bash
cp .env.example .env
pnpm install
```

Les secrets de `.env.example` sont des valeurs de développement. L'application refuse de démarrer en `NODE_ENV=production` si elles n'ont pas été remplacées.

## Lancer

API sur la machine, PostgreSQL dans Docker :

```bash
docker compose up postgres -d
pnpm start:dev
```

API et PostgreSQL dans Docker :

```bash
docker compose up --build
```

Le conteneur `api` force `DATABASE_HOST=postgres`. En local, `.env` garde `DATABASE_HOST=localhost`.

- API : `http://localhost:3000/api/v1`
- Swagger : `http://localhost:3000/api/docs`

## Scripts

| Script               | Rôle                                          |
| -------------------- | --------------------------------------------- |
| `pnpm start:dev`     | API en watch                                  |
| `pnpm build`         | Compilation                                   |
| `pnpm lint`          | ESLint                                        |
| `pnpm format`        | Prettier                                      |
| `pnpm test`          | Tests unitaires et couverture de `src/config` |
| `pnpm test:e2e`      | Parcours HTTP                                 |
| `pnpm migration:run` | Applique les migrations (après `pnpm build`)  |
| `pnpm seed`          | Crée le compte SUPER_ADMIN s'il n'existe pas  |

Les scripts de migration, de seed et d'export OpenAPI seront ajoutés avec la base et Swagger complet.

## Décisions de cette étape

- NestJS 12 est ESM uniquement : le projet reste en ESM, avec des imports `.js`. Jest est configuré pour cet ESM, conformément au cahier des charges (le scaffold proposait Vitest).
- La validation d'environnement utilise Zod, accepté par le cahier des charges, via `ConfigModule.forRoot({ validate })`.
- `@nestjs/observe`, ajouté par le CLI, a été retiré : il est hors stack et introduisait des clés en dur.
- ESLint remplace oxlint, pour le même motif.
- `DATABASE_SYNCHRONIZE=true` est rejeté au démarrage.
- Les défauts métier (frais, OTP, médias, non-contournement) sont des variables validées. Ils seront copiés en base à l'étape settings.

## Auth

Les 14 routes `/api/v1/auth` couvrent l'inscription par téléphone, l'OTP, la connexion, la rotation du refresh token et les sessions. PostgreSQL doit être démarré, puis :

```bash
pnpm build
pnpm migration:run
pnpm seed
pnpm start:dev
```

Le fournisseur SMS `console` écrit le code dans les logs. Les autres fournisseurs répondent par une erreur explicite tant que leur adaptateur n'est pas branché.

## Suite

Profils, placements, messagerie masquée, paiements Mobile Money, admin. La doc d'architecture (`docs/ARCHITECTURE.md`, `docs/ADDING-A-PROVIDER.md`) sera rédigée quand les ports existeront.
