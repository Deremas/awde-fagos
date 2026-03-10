import "dotenv/config";

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required to apply the public schema.");
}

const { Pool } = (await import("pg")) as {
  Pool: new (config: ReturnType<typeof createPgPoolConfig>) => {
    query: (sql: string) => Promise<unknown>;
    end: () => Promise<void>;
  };
};

const migrationPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "prisma",
  "migrations",
  "202603090001_production_public_persistence",
  "migration.sql",
);

const sql = await readFile(migrationPath, "utf8");
const pool = new Pool(
  createPgPoolConfig(process.env.DATABASE_URL, {
    rejectUnauthorized: process.env.DATABASE_SSL_REJECT_UNAUTHORIZED !== "false",
  }),
);

try {
  await pool.query(sql);
  console.info("[schema] applied public persistence migration");
} finally {
  await pool.end();
}

function createPgPoolConfig(
  connectionString: string,
  options?: {
    rejectUnauthorized?: boolean;
  },
) {
  const url = new URL(connectionString);

  return {
    host: url.hostname,
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ""),
    ...(options?.rejectUnauthorized === false
      ? {
          ssl: {
            rejectUnauthorized: false,
          },
        }
      : {}),
  };
}
