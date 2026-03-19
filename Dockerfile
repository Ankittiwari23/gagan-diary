FROM node:20.18-alpine AS base

WORKDIR /app

# ── Dependencies ──
FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

# ── Builder ──
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build args become env vars at build time
ARG STORAGE_MODE=json
ARG MONGODB_URI=
ARG ADMIN_USERNAME=gagan
ARG ADMIN_PASSWORD=gagan123
ARG JWT_SECRET=change-me-in-production

ENV STORAGE_MODE=$STORAGE_MODE
ENV MONGODB_URI=$MONGODB_URI
ENV ADMIN_USERNAME=$ADMIN_USERNAME
ENV ADMIN_PASSWORD=$ADMIN_PASSWORD
ENV JWT_SECRET=$JWT_SECRET

RUN npm run build

# ── Runner ──
FROM base AS runner
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder /app/data ./data
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
