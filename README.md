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