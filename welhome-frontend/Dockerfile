FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# Next.js fige ces adresses dans l'image : elles se donnent à la construction, pas au démarrage.
ARG WELHOME_AUTH_URL
ARG WELHOME_SANTE_URL
RUN : "${WELHOME_AUTH_URL:?adresse du service auth obligatoire (--build-arg)}" \
      "${WELHOME_SANTE_URL:?adresse du service sante obligatoire (--build-arg)}"
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
COPY --from=build --chown=node:node /app/.next ./.next
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/public ./public
COPY --from=build /app/package.json /app/next.config.mjs ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=5s --timeout=5s --start-period=30s --retries=10 \
  CMD wget -q -O /dev/null http://127.0.0.1:3000/login || exit 1
CMD ["node_modules/.bin/next", "start"]
