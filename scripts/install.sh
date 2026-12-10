#!/bin/sh
set -eu

ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
cd "$ROOT"

if ! command -v docker >/dev/null 2>&1; then
  echo "ERROR: instala Docker Engine y el complemento Docker Compose antes de continuar." >&2
  exit 1
fi
if ! docker compose version >/dev/null 2>&1; then
  echo "ERROR: Docker Compose v2 no está disponible." >&2
  exit 1
fi
if ! command -v openssl >/dev/null 2>&1; then
  echo "ERROR: se necesita openssl para generar secretos seguros." >&2
  exit 1
fi

if [ ! -f .env ]; then
  cp .env.example .env
  JWT_SECRET="$(openssl rand -hex 32)"
  DB_PASSWORD="$(openssl rand -hex 24)"
  ADMIN_PASSWORD="$(openssl rand -hex 16)"
  sed -i "s|REPLACE_WITH_AT_LEAST_32_RANDOM_CHARACTERS|$JWT_SECRET|" .env
  sed -i "s|CHANGE_THIS_LONG_PASSWORD|$ADMIN_PASSWORD|" .env
  sed -i "s|admin@example.com|admin@localhost|" .env
  sed -i "s|POSTGRES_PASSWORD=CHANGE_THIS_DATABASE_PASSWORD|POSTGRES_PASSWORD=$DB_PASSWORD|" .env
  echo "Se creó .env con secretos aleatorios."
  echo "Administrador inicial: admin@localhost"
  echo "Contraseña inicial: $ADMIN_PASSWORD"
  echo "Guarda la contraseña ahora; no se volverá a mostrar."
else
  echo "Se conserva el .env existente; no se sobrescriben credenciales."
fi

echo
echo "Revisa .env, especialmente dominio, correo y configuración opcional de pagos."
echo "Después ejecuta: docker compose up -d --build"
echo "Cuando la aplicación esté activa, crea el administrador con: docker compose exec app npm run admin:create"
