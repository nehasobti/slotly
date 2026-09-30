import { Pool, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import { migrate } from "drizzle-orm/neon-serverless/migrator";
import ws from "ws";
import * as dotenv from "dotenv";
import * as path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });
dotenv.config({ path: path.resolve(__dirname, "../.env") });

if (typeof WebSocket === "undefined") {
  neonConfig.webSocketConstructor = ws;
}

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("❌ DATABASE_URL is not set in environment.");
  process.exit(1);
}

const pool = new Pool({ connectionString });
const db = drizzle(pool);

async function runMigration() {
  console.log("⏳ Starting database migrations...");
  const client = await pool.connect();

  try {
    // 1. Ensure btree_gist extension is installed
    console.log("🔹 Ensuring 'btree_gist' extension exists...");
    await client.query("CREATE EXTENSION IF NOT EXISTS btree_gist;");

    // 2. Run Drizzle standard migrations
    const migrationsFolder = path.resolve(__dirname, "../drizzle/migrations");
    console.log(`🔹 Running Drizzle migrations from: ${migrationsFolder}`);
    await migrate(db, { migrationsFolder });

    // 3. Ensure Better Auth plugin columns exist
    console.log("🔹 Ensuring Better Auth plugin columns exist...");
    await client.query(`
      ALTER TABLE "session" ADD COLUMN IF NOT EXISTS "impersonated_by" text;
      ALTER TABLE "invitation" ADD COLUMN IF NOT EXISTS "created_at" timestamp with time zone DEFAULT now() NOT NULL;
    `);

    // 4. Apply double-booking exclusion constraint if not present
    console.log("🔹 Applying exclusion constraint on 'bookings'...");
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'no_double_booking'
        ) THEN
          ALTER TABLE "bookings"
          ADD CONSTRAINT "no_double_booking"
          EXCLUDE USING gist (
            staff_id WITH =,
            tstzrange(starts_at, ends_at) WITH &&
          )
          WHERE (status IN ('pending_payment', 'confirmed'));
        END IF;
      END $$;
    `);

    console.log("✅ All migrations and PostgreSQL exclusion constraints applied successfully!");
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration();
