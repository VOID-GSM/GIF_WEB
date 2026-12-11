FROM node:22-alpine AS base
WORKDIR /app

# 1) 모노레포에서 client 빌드에 필요한 워크스페이스만 추려낸다.
#    out/json : package.json + 축소된 lockfile (의존성 설치 레이어용)
#    out/full : 실제 소스 코드
FROM base AS pruner
# turbo 버전은 루트 lockfile에 고정된 버전을 그대로 따른다.
COPY package-lock.json ./
RUN npm install -g turbo@$(node -p "require('./package-lock.json').packages['node_modules/turbo'].version")
COPY . .
RUN turbo prune client --docker

# 2) 의존성 설치 — package.json/lockfile이 바뀔 때만 다시 실행된다.
FROM base AS deps
RUN apk add --no-cache libc6-compat
COPY --from=pruner /app/out/json/ .
RUN npm ci

# 3) 빌드
FROM base AS builder
COPY --from=deps /app/ .
COPY --from=pruner /app/out/full/ .
# turbo prune 결과물에는 gitignore된 .env가 빠지므로 빌드 컨텍스트에서 직접 가져온다.
# (매칭되는 .env가 없어도 COPY가 실패하지 않도록 package.json을 함께 지정)
COPY apps/client/package.json apps/client/.env* ./apps/client/
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build --workspace=client

# 4) 실행 — standalone 결과물만 담는다.
#    standalone은 실행 시 .env/.env.production만 읽으므로(.env.local 미포함), 서버 전용 운영 값은
#    apps/client/.env.production 또는 docker-compose env_file로 넘긴다.
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

RUN addgroup -S -g 1001 nodejs && adduser -S -u 1001 -G nodejs nextjs

COPY --from=builder --chown=nextjs:nodejs /app/apps/client/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/client/.next/static ./apps/client/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/client/public ./apps/client/public

USER nextjs
EXPOSE 3000

CMD ["node", "apps/client/server.js"]
