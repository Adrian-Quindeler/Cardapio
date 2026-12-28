import { config } from "dotenv";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { readMigrationFiles } from "drizzle-orm/migrator";

config({ path: ".env.local" });

const MIGRATIONS_FOLDER = "./drizzle/migrations";

// Migrations 0000 a 0004: a 0004 era aplicada à mão, sem registro no Drizzle.
const BASELINE_COUNT = 5;

/**
 * Banco que já tem a coluna da 0004 recebe o registro das migrations antigas,
 * para o Drizzle não tentar aplicá-las de novo.
 */
async function registerBaseline(client: Client) {
  const columns = await client.execute(`PRAGMA table_info(products)`);
  const hasColumn = columns.rows.some((row) => row.name === "wholesale_quantity");

  if (!hasColumn) return;

  await client.execute(
    `CREATE TABLE IF NOT EXISTS __drizzle_migrations (id SERIAL PRIMARY KEY, hash text NOT NULL, created_at numeric)`
  );

  const applied = await client.execute(`SELECT created_at FROM __drizzle_migrations`);
  const appliedDates = new Set(applied.rows.map((row) => Number(row.created_at)));

  const missing = readMigrationFiles({ migrationsFolder: MIGRATIONS_FOLDER })
    .slice(0, BASELINE_COUNT)
    .filter((migration) => !appliedDates.has(migration.folderMillis));

  for (const migration of missing) {
    await client.execute({
      sql: `INSERT INTO __drizzle_migrations (hash, created_at) VALUES (?, ?)`,
      args: [migration.hash, migration.folderMillis],
    });
  }
}

async function applyMigrations() {
  const client = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN,
  });

  try {
    console.log("Applying migrations...");

    await registerBaseline(client);
    await migrate(drizzle(client), { migrationsFolder: MIGRATIONS_FOLDER });

    console.log("✓ Migrations applied successfully");
  } catch (error) {
    console.error("✗ Error applying migrations:", error);
    process.exit(1);
  }
}

applyMigrations().catch(console.error);
