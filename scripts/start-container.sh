#!/bin/sh
set -eu

echo "Preparando el esquema de PostgreSQL..."
npm run db:migrate

echo "Iniciando Sabor & Brasa..."
exec node server/index.js
