#!/bin/sh
set -eu

echo "Booting fridge app..."

if [ -z "${DATABASE_URL:-}" ]; then
  echo "ERROR: DATABASE_URL is not set. Add it to the Render Web Service environment variables."
  exit 1
fi

echo "Running Prisma db push..."
./node_modules/.bin/prisma db push

echo "Running seed..."
node dist/prisma/seed.js

echo "Starting server on port ${PORT:-3001}..."
exec node dist/src/server.js
