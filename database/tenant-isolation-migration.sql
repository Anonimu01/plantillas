-- Aislamiento de datos por negocio. Ejecutar después de business-registration-migration.sql.
BEGIN;
INSERT INTO businesses(name,slug,owner_name,owner_email)
VALUES ('Negocio principal','principal','Administrador','admin@local.invalid')
ON CONFLICT (slug) DO NOTHING;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS business_id BIGINT REFERENCES businesses(id);
ALTER TABLE products ADD COLUMN IF NOT EXISTS business_id BIGINT REFERENCES businesses(id);
ALTER TABLE customers ADD COLUMN IF NOT EXISTS business_id BIGINT REFERENCES businesses(id);
ALTER TABLE orders ADD COLUMN IF NOT EXISTS business_id BIGINT REFERENCES businesses(id);
ALTER TABLE restaurant_settings ADD COLUMN IF NOT EXISTS business_id BIGINT REFERENCES businesses(id);
DO $$
DECLARE default_id BIGINT;
BEGIN
 SELECT id INTO default_id FROM businesses WHERE slug='principal';
 UPDATE admin_users SET business_id=default_id WHERE business_id IS NULL;
 UPDATE categories SET business_id=default_id WHERE business_id IS NULL;
 UPDATE products SET business_id=default_id WHERE business_id IS NULL;
 UPDATE customers SET business_id=default_id WHERE business_id IS NULL;
 UPDATE orders SET business_id=default_id WHERE business_id IS NULL;
 UPDATE restaurant_settings SET business_id=default_id WHERE business_id IS NULL;
END $$;
ALTER TABLE categories ALTER COLUMN business_id SET NOT NULL;
ALTER TABLE products ALTER COLUMN business_id SET NOT NULL;
ALTER TABLE customers ALTER COLUMN business_id SET NOT NULL;
ALTER TABLE orders ALTER COLUMN business_id SET NOT NULL;
ALTER TABLE restaurant_settings ALTER COLUMN business_id SET NOT NULL;
ALTER TABLE categories DROP CONSTRAINT IF EXISTS categories_name_key;
CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_business_name ON categories(business_id,lower(name));
ALTER TABLE restaurant_settings DROP CONSTRAINT IF EXISTS restaurant_settings_pkey;
ALTER TABLE restaurant_settings ADD CONSTRAINT restaurant_settings_pkey PRIMARY KEY (business_id,key);
CREATE INDEX IF NOT EXISTS idx_products_business ON products(business_id,active);
CREATE INDEX IF NOT EXISTS idx_orders_business_created ON orders(business_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_customers_business ON customers(business_id);
COMMIT;
