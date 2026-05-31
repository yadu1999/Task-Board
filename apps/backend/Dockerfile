FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache openssl wget

# ─── Install dependencies ─────────────────────────────────────────────────────
FROM base AS deps
COPY apps/backend/package.json ./package.json
COPY apps/backend/package-lock.json* ./
RUN npm install --include=dev

# ─── Build ────────────────────────────────────────────────────────────────────
FROM deps AS builder
COPY apps/backend/. .
RUN npx prisma generate --schema=./prisma/schema.prisma
RUN npx tsc --project tsconfig.json

# ─── Production ───────────────────────────────────────────────────────────────
FROM base AS production
ENV NODE_ENV=production

COPY apps/backend/package.json ./package.json
COPY apps/backend/package-lock.json* ./

# Install production deps only
RUN npm install --omit=dev

# Copy generated prisma client
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

# Copy built output and schema
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma

RUN mkdir -p logs

EXPOSE 3001

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=5 \
  CMD wget -qO- http://localhost:3001/health || exit 1

CMD ["sh", "-c", "npx prisma migrate deploy --schema=./prisma/schema.prisma && node dist/server.js"]
