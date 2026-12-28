-- Operaciones de restaurante: empleados, permisos, inventario, caja, ventas y facturas.
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock_quantity NUMERIC(12,3) NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS low_stock_threshold NUMERIC(12,3) NOT NULL DEFAULT 5;
CREATE TABLE IF NOT EXISTS employees (
 id BIGSERIAL PRIMARY KEY, business_id BIGINT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
 full_name TEXT NOT NULL, email TEXT, phone TEXT, job_title TEXT NOT NULL DEFAULT 'Empleado',
 pin_hash TEXT NOT NULL, permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
 active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_employees_business_email ON employees(business_id,lower(email)) WHERE email IS NOT NULL;
CREATE TABLE IF NOT EXISTS cash_sessions (
 id BIGSERIAL PRIMARY KEY,business_id BIGINT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
 employee_id BIGINT REFERENCES employees(id),opened_by BIGINT REFERENCES admin_users(id),opened_by_employee BIGINT REFERENCES employees(id),
 opening_amount NUMERIC(12,2) NOT NULL CHECK(opening_amount>=0),opened_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 closing_amount NUMERIC(12,2),expected_amount NUMERIC(12,2),difference NUMERIC(12,2),
 closed_by BIGINT REFERENCES admin_users(id),closed_by_employee BIGINT REFERENCES employees(id),closed_at TIMESTAMPTZ,status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed')),notes TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_cash_one_open_per_business ON cash_sessions(business_id) WHERE status='open';
CREATE TABLE IF NOT EXISTS cash_movements (
 id BIGSERIAL PRIMARY KEY,business_id BIGINT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
 session_id BIGINT NOT NULL REFERENCES cash_sessions(id) ON DELETE CASCADE,
 employee_id BIGINT REFERENCES employees(id),movement_type TEXT NOT NULL CHECK(movement_type IN ('in','out')),
 amount NUMERIC(12,2) NOT NULL CHECK(amount>0),reason TEXT NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sales (
 id BIGSERIAL PRIMARY KEY,business_id BIGINT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
 session_id BIGINT REFERENCES cash_sessions(id),employee_id BIGINT REFERENCES employees(id),
 subtotal NUMERIC(12,2) NOT NULL,total NUMERIC(12,2) NOT NULL,discount NUMERIC(12,2) NOT NULL DEFAULT 0,
 tax NUMERIC(12,2) NOT NULL DEFAULT 0,payment_method TEXT NOT NULL,
 cash_received NUMERIC(12,2) NOT NULL DEFAULT 0,change_due NUMERIC(12,2) NOT NULL DEFAULT 0,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sale_items (
 id BIGSERIAL PRIMARY KEY,sale_id BIGINT NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
 product_id BIGINT REFERENCES products(id),product_name TEXT NOT NULL,quantity NUMERIC(12,3) NOT NULL CHECK(quantity>0),
 unit_price NUMERIC(12,2) NOT NULL,line_total NUMERIC(12,2) NOT NULL
);
CREATE TABLE IF NOT EXISTS invoices (
 id BIGSERIAL PRIMARY KEY,business_id BIGINT NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
 sale_id BIGINT NOT NULL UNIQUE REFERENCES sales(id),invoice_number TEXT NOT NULL,
 customer_name TEXT,customer_document TEXT,created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(business_id,invoice_number)
);
CREATE INDEX IF NOT EXISTS idx_sales_business_date ON sales(business_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cash_business_date ON cash_sessions(business_id,opened_at DESC);
