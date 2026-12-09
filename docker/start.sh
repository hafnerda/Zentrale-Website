#!/bin/sh
# Startet die Website im Container:
# 1. Datenbank auf den neuesten Stand bringen (Migrationen aus src/migrations)
# 2. Beim allerersten Start die Startdaten einspielen
# 3. Spielplan abgleichen (Bundesliga, DFB-Pokal, Champions League)
# 4. Website starten
set -e

DB_FILE="${DATABASE_URL#file:}"
FIRST_START=false
if [ ! -f "$DB_FILE" ]; then
  FIRST_START=true
fi

echo "Datenbank wird auf den neuesten Stand gebracht …"
npm run payload -- migrate

if [ "$FIRST_START" = true ]; then
  echo "Erster Start: Startdaten werden eingespielt …"
  npm run seed
fi

echo "Spielplan wird abgeglichen …"
npm run spielplan || echo "Spielplan-Abgleich hat nicht geklappt – er läuft alle 6 Stunden von selbst erneut."

echo "Website startet: ${NEXT_PUBLIC_SERVER_URL:-http://localhost:3200}"
exec node_modules/.bin/next start -p 3000
