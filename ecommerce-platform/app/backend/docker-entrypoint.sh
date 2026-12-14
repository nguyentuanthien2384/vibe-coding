#!/bin/sh
set -e

mkdir -p /app/uploads/images

echo "[backend] Syncing Prisma schema with MySQL..."
npx prisma db push

echo "[backend] Starting NestJS production server..."
exec npm run start:prod
