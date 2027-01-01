# Authentication and Profile Management

## How to Run the Project

### Prerequisites

- Docker
- Docker Compose

### Start the Applications

From the root directory, run:

```bash
docker compose up --build
```

### Access the Applications

- Frontend: http://localhost:3000
- Backend: http://localhost:4000
- Backend Health Check: http://localhost:4000/health

Both applications support live reloading during development.

### Stop the Applications

```bash
docker compose down
```

### Run Without Docker

Requires Node.js 22 and npm.

```bash
npm ci
cp apps/backend/.env.example apps/backend/.env
npm run dev
```

### Verify Build and Lint

```bash
npm run build
npm run lint
```

## Backend Structure

`apps/backend/src/app.ts` configures Express and the existing `/health` route.
`server.ts` loads environment variables and starts the HTTP server.

Authentication-specific code lives in
`src/modules/auth/features/F1001-authentication-management/`, with its FRD and TDD
in that feature's `docs/specs/` directory. The profile module remains in
`src/modules/user/`. Endpoint controllers, services, repositories, tests and
`auth.route.ts` will be added within the authentication feature when implemented.
Supporting folders are `config/`, `db/schema/`, `errors/`, `interfaces/`,
`middlewares/` and `utils/`. Authentication feature directories are created only
when they contain meaningful files.

## Shared Schemas and Types

`packages/schemas-types` is a private npm workspace dependency of both applications.
It has no `src/` folder:

- `tables/`: future Zod schemas corresponding to database tables.
- `types/auth/`: future authentication request and response schemas and inferred types.
- `types/user/`: future user request and response schemas and inferred types.

Drizzle table definitions belong in `apps/backend/src/db/schema/users/` and are
exported through `apps/backend/src/db/schema/index.ts`.
No database or authentication implementation is included in this initialization.

The shared package exposes TypeScript source files directly. Once implemented,
individual contracts will be imported via
`schemas-types/tables/users/<name>`, `schemas-types/types/auth/<name>` or
`schemas-types/types/user/<name>`. There is no root barrel export.

The package has no build script, generated JavaScript or declaration output.
Its TypeScript configuration uses `noEmit` for future type checking. Configure
each application's compilation of shared TypeScript when the first schema or
contract is implemented; no application-specific compilation changes are included
in this initialization. The existing optional Docker build hooks are harmless
while the package has no build script.

Docker Compose mounts the shared source folder into both development containers.
