FROM node:20-alpine AS base
WORKDIR /app

# ─── Install dependencies ─────────────────────────────────────────────────────
FROM base AS deps
COPY apps/frontend/package.json ./package.json
COPY apps/frontend/package-lock.json* ./
RUN npm install --include=dev

# ─── Build ────────────────────────────────────────────────────────────────────
FROM deps AS builder
COPY apps/frontend/. .
# Override vite config to not use path aliases
RUN npx vite build

# ─── Serve with nginx ──────────────────────────────────────────────────────────
FROM nginx:1.25-alpine AS production
COPY --from=builder /app/dist /usr/share/nginx/html
COPY apps/frontend/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -qO- http://localhost:80 || exit 1

CMD ["nginx", "-g", "daemon off;"]
