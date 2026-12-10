-- Migración necesaria para que la API use identificadores públicos y tokens seguros.
ALTER TABLE orders ADD COLUMN IF NOT EXISTS public_id TEXT UNIQUE;
ALTER TABLE orders ADD COLUMN IF NOT EXISTS confirmation_token_hash TEXT;
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_public_id ON orders(public_id);
CREATE INDEX IF NOT EXISTS idx_orders_confirmation_hash ON orders(confirmation_token_hash);
