# Zentrale-Website im Live-Modus (zum Testen auf dem eigenen Rechner, später fürs Hosting)
# Start: docker compose up --build   →   http://localhost:3200

FROM node:26-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

# Abhängigkeiten (eigene Schicht, damit sie nur bei Änderungen an package*.json neu geladen werden)
FROM base AS deps
COPY package.json package-lock.json .npmrc ./
RUN npm ci

# Seite bauen
FROM base AS build
# Wird beim Bauen fest eingesetzt (Teilen-Vorschau, Google-Daten)
ARG NEXT_PUBLIC_SERVER_URL=http://localhost:3200
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Datenbank und Geheimnis werden beim Bauen nicht gebraucht, die echten Werte kommen beim Start
RUN DATABASE_URL=file:/tmp/build.db PAYLOAD_SECRET=nur-fuer-den-build npm run build

# Laufen lassen
FROM base AS run
ENV NODE_ENV=production
ENV NODE_OPTIONS=--no-deprecation
COPY --from=build --chown=node:node /app ./
RUN mkdir -p /data /app/media && chown node:node /data /app/media
USER node
EXPOSE 3000
CMD ["sh", "docker/start.sh"]
