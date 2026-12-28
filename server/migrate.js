require("dotenv").config();
const fs = require("node:fs/promises");
const path = require("node:path");
const { Pool } = require("pg");
const { getDatabaseSsl } = require("./db-ssl");

const files = [
  "schema.sql",
  "backend-migration.sql",
  "payments-migration.sql",
  "business-registration-migration.sql",
  "tenant-isolation-migration.sql",
  "restaurant-operations-migration.sql"
];

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL en el archivo .env.");
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: getDatabaseSsl(process.env.DATABASE_URL)
  });
  const client = await pool.connect();
  let locked = false;
  try {
    await client.query("SELECT pg_advisory_lock($1)", [7242026]);
    locked = true;
    await client.query(`CREATE TABLE IF NOT EXISTS app_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

    for (const name of files) {
      const already = await client.query("SELECT 1 FROM app_migrations WHERE name = $1", [name]);
      if (already.rowCount) {
        console.log("Ya aplicada:", name);
        continue;
      }

      const sql = await fs.readFile(path.join(__dirname, "..", "database", name), "utf8");
      console.log("Aplicando:", name);
      await client.query("BEGIN");
      try {
        await client.query(sql);
        await client.query("INSERT INTO app_migrations(name) VALUES($1)", [name]);
        await client.query("COMMIT");
        console.log("Aplicada correctamente:", name);
      } catch (error) {
        await client.query("ROLLBACK");
        throw new Error("Falló " + name + "; se revirtió esa migración. " + error.message);
      }
    }
    console.log("Base de datos preparada. No se han creado credenciales ni datos de pago.");
  } finally {
    if (locked) await client.query("SELECT pg_advisory_unlock($1)", [7242026]).catch(() => {});
    client.release();
    await pool.end();
  }
}

main().catch(error => {
  console.error("No se pudo preparar PostgreSQL:", error.message);
  process.exitCode = 1;
});
