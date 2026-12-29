# Base stage
FROM node:22-alpine AS base

WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/backend/package.json ./apps/backend/
COPY apps/frontend/package.json ./apps/frontend/
COPY packages/schemas-types/package.json ./packages/schemas-types/


# Development stage
FROM base AS development

RUN npm ci

COPY . .

EXPOSE 4000

CMD ["npm", "run", "dev", "-w", "backend"]


# Build stage
FROM development AS build

RUN npm run build -w schemas-types --if-present
RUN npm run build -w backend


# Production dependencies stage
FROM base AS deps

RUN npm ci --omit=dev --workspace=backend


# Production stage
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/apps/backend ./apps/backend
COPY --from=build /app/packages/schemas-types ./packages/schemas-types
COPY --from=build /app/apps/backend/dist ./apps/backend/dist

WORKDIR /app/apps/backend

USER node

EXPOSE 4000

CMD ["node", "dist/server.js"]
