-- Registro de negocios y propietarios para Plantillas.
-- Ejecutar una sola vez en la base PostgreSQL antes de desplegar la versión nueva.
BEGIN;
CREATE TABLE IF NOT EXISTS businesses (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  owner_name TEXT NOT NULL,
  owner_email TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE admin_users ADD COLUMN IF NOT EXISTS business_id BIGINT REFERENCES businesses(id) ON DELETE RESTRICT;
CREATE INDEX IF NOT EXISTS idx_admin_users_business_id ON admin_users(business_id);
COMMIT;
