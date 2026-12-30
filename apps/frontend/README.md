# Authentication and Profile Management Frontend

This Next.js application belongs to the npm workspace at the repository root.
It uses the App Router in the root-level `app/` directory and standalone output
for the production Docker image. There is no `src/` directory.

## Development and verification

Run these commands from the repository root:

```bash
npm ci
npm run dev -w frontend
```

Open http://localhost:3000. To run both applications in Docker with live reloading:

```bash
docker compose up --build
```

Compose mounts `app/`, `components/`, `context/`, `modules/`, `providers/`,
`shared/`, `public/`, and `packages/schemas-types/` into the frontend container.
Rebuild the development image after changing dependencies or configuration such
as import aliases. Stop the containers with `docker compose down`.

Verify all workspaces from the repository root:

```bash
npm run lint
npm run build
```

## Directory structure

This tree records the intended architecture. Empty directories exist locally,
but Git will track them only when implementation files are added. Recreate a
directory as needed for its Jira story; do not add `.gitkeep` files, empty modules,
or speculative implementations to retain it.

```text
apps/frontend/
├── app/
│   ├── favicon.ico
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
├── context/
│   └── types/
├── modules/
│   ├── auth/
│   │   ├── api/
│   │   ├── components/
│   │   │   ├── (form)/
│   │   │   └── pages/
│   │   ├── constants/
│   │   ├── handlers/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   └── user/
│       ├── api/
│       ├── components/
│       │   ├── (form)/
│       │   └── pages/
│       ├── constants/
│       ├── handlers/
│       ├── hooks/
│       ├── services/
│       ├── types/
│       └── utils/
├── providers/
│   └── types/
├── shared/
│   ├── api/
│   ├── components/
│   ├── constants/
│   └── utils/
├── public/
├── AGENTS.md
├── Dockerfile
├── README.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Responsibilities

| Location | Responsibility |
| --- | --- |
| `app/` | Route entry points and layouts; delegate feature UI to module page components when implemented. |
| `components/` | Application-wide components, such as an application shell. |
| `context/` | Global application contexts; context types belong in `context/types/`. |
| `providers/` | Application infrastructure providers; provider props belong in `providers/types/`. |
| `modules/auth/`, `modules/user/` | Feature-specific implementation, owned by the corresponding Jira stories. |
| Module `api/` | HTTP communication. |
| Module `services/` | Validation and data transformation. |
| Module `handlers/` | Action orchestration and user feedback. |
| Module `hooks/` | Feature-specific React hooks. |
| Module `components/(form)/` | Feature form components. Outside `app/`, the parentheses are organizational and have no routing behavior. |
| Module `components/pages/` | Page-level components and presenters. |
| Module `constants/`, `utils/` | Feature-specific constants and helper functions. |
| Module `types/` | Component props and frontend-specific model types. |
| `shared/api/` | Reusable HTTP infrastructure when API integration is implemented. |
| `shared/components/` | Reusable UI primitives used across features. |
| `shared/constants/`, `shared/utils/` | Reusable frontend constants and helpers. |

Keep feature-specific code inside its module. Use `components/` for components
tied to the application as a whole and `shared/components/` for reusable UI
primitives. Add infrastructure files when a concrete need exists.

## Imports and naming

The aliases in `tsconfig.json` map `@/*` to the frontend root and `@modules/*` to
`modules/*`. For future implementations, `@/shared/utils/<name>` addresses a shared
helper and `@modules/auth/api/auth-api` addresses the auth API module. These are
naming examples, not existing implementations.

| File kind | Example |
| --- | --- |
| Component | `RegisterForm.tsx`, `SignInPresenter.tsx` |
| Hook | `useProfileQuery.ts` |
| API | `auth-api.ts` |
| Service | `auth-service.ts` |
| Handler | `sign-in.handlers.ts` |
| Constants | `auth.constants.ts` |
| Component types | `sign-in.component.types.ts` |

## Shared contracts and implementation scope

Both applications depend on `packages/schemas-types`, which exposes TypeScript
source directly. Future table schemas belong in its `tables/` directory; endpoint
request and response schemas and inferred types belong in `types/auth/` and
`types/user/`. Frontend module `types/` directories contain UI-specific types,
not copies of shared contracts. Do not create a frontend `contracts/` directory
or additional shared packages for UI, constants, or utilities.

Configure application-specific compilation of shared TypeScript when the first
shared schema is implemented. This initialization includes no schemas, API
integration, authentication contexts, route protection, registration, sign-in,
email verification, logout, or profile functionality. Those belong to their
corresponding Jira stories.
