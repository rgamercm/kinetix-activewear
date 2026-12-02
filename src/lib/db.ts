import os from "node:os";
import path from "node:path";
import type { Pool, PoolClient } from "pg";
import { SCHEMA_SQL } from "./schema";
import { seedDatabase, type QueryExecutor } from "./seed";

type PGliteInstance = import("@electric-sql/pglite").PGlite;

const globalState = globalThis as unknown as {
  __kinetixPool?: Pool;
  __kinetixPglitePromise?: Promise<PGliteInstance>;
  __kinetixReadyPromise?: Promise<void>;
  __kinetixMode?: "pg" | "pglite";
};

function isPostgresUrl(url?: string): url is string {
  return Boolean(
    url && (url.startsWith("postgres://") || url.startsWith("postgresql://"))
  );
}

async function getPool(): Promise<Pool> {
  if (!globalState.__kinetixPool) {
    const { Pool } = await import("pg");
    const url = process.env.DATABASE_URL!;
    const isLocalHost =
      url.includes("localhost") || url.includes("127.0.0.1");
    const hasExplicitDisable = url.includes("sslmode=disable");
    globalState.__kinetixPool = new Pool({
      connectionString: url,
      max: 5,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      ssl:
        !isLocalHost && !hasExplicitDisable
          ? { rejectUnauthorized: false }
          : undefined,
    });
  }
  return globalState.__kinetixPool;
}

async function getPglite(): Promise<PGliteInstance> {
  if (!globalState.__kinetixPglitePromise) {
    globalState.__kinetixPglitePromise = (async () => {
      const { PGlite } = await import("@electric-sql/pglite");
      const defaultDataDir = process.env.VERCEL
        ? path.join(os.tmpdir(), "kinetix-pgdata")
        : path.join(process.cwd(), ".pgdata");
      const dbPath =
        process.env.KINETIX_DB_PATH === ":memory:"
          ? undefined
          : process.env.KINETIX_DB_PATH || defaultDataDir;
      const instance = dbPath ? new PGlite(dbPath) : new PGlite();
      await instance.waitReady;
      return instance;
    })();
  }
  return globalState.__kinetixPglitePromise;
}

function makePgClientExecutor(client: Pool | PoolClient): QueryExecutor {
  return {
    async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
      const res = await client.query(sql, params);
      return res.rows as T[];
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
      const res = await client.query(sql, params);
      return (res.rows[0] as T | undefined) ?? null;
    },
    async execute(sql: string, params: unknown[] = []) {
      const res = await client.query(sql, params);
      return { rowCount: res.rowCount ?? 0 };
    },
  };
}

function makePgliteExecutor(pg: {
  query: <T>(
    sql: string,
    params?: unknown[]
  ) => Promise<{ rows: T[]; affectedRows?: number }>;
}): QueryExecutor {
  return {
    async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
      const res = await pg.query<T>(sql, params);
      return res.rows;
    },
    async queryOne<T = Record<string, unknown>>(sql: string, params: unknown[] = []) {
      const res = await pg.query<T>(sql, params);
      return res.rows[0] ?? null;
    },
    async execute(sql: string, params: unknown[] = []) {
      const res = await pg.query(sql, params);
      return { rowCount: res.affectedRows ?? res.rows.length };
    },
  };
}

export async function ensureDatabaseReady(): Promise<void> {
  if (!globalState.__kinetixReadyPromise) {
    globalState.__kinetixReadyPromise = (async () => {
      if (isPostgresUrl(process.env.DATABASE_URL)) {
        globalState.__kinetixMode = "pg";
        const pool = await getPool();
        const client = await pool.connect();
        try {
          await client.query("BEGIN");
          // Serialize schema + seed across concurrent serverless cold starts
          await client.query("SELECT pg_advisory_xact_lock(20260412)");
          await client.query(SCHEMA_SQL);
          await seedDatabase(makePgClientExecutor(client));
          await client.query("COMMIT");
        } catch (err) {
          await client.query("ROLLBACK").catch(() => {});
          throw err;
        } finally {
          client.release();
        }
      } else {
        globalState.__kinetixMode = "pglite";
        const pglite = await getPglite();
        await pglite.exec(SCHEMA_SQL);
        await pglite.transaction(async (tx) => {
          await seedDatabase(makePgliteExecutor(tx));
        });
      }
    })().catch((err) => {
      globalState.__kinetixReadyPromise = undefined;
      throw err;
    });
  }
  return globalState.__kinetixReadyPromise;
}

export function getDatabaseEngineName(): string {
  return isPostgresUrl(process.env.DATABASE_URL)
    ? "PostgreSQL Cloud (pg / Neon-Supabase)"
    : "PostgreSQL Local WASM (PGlite)";
}

export async function query<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T[]> {
  await ensureDatabaseReady();
  if (isPostgresUrl(process.env.DATABASE_URL)) {
    const pool = await getPool();
    return makePgClientExecutor(pool).query<T>(sql, params);
  }
  const pglite = await getPglite();
  return makePgliteExecutor(pglite).query<T>(sql, params);
}

export async function queryOne<T = Record<string, unknown>>(
  sql: string,
  params: unknown[] = []
): Promise<T | null> {
  await ensureDatabaseReady();
  if (isPostgresUrl(process.env.DATABASE_URL)) {
    const pool = await getPool();
    return makePgClientExecutor(pool).queryOne<T>(sql, params);
  }
  const pglite = await getPglite();
  return makePgliteExecutor(pglite).queryOne<T>(sql, params);
}

export async function execute(
  sql: string,
  params: unknown[] = []
): Promise<{ rowCount: number }> {
  await ensureDatabaseReady();
  if (isPostgresUrl(process.env.DATABASE_URL)) {
    const pool = await getPool();
    return makePgClientExecutor(pool).execute(sql, params);
  }
  const pglite = await getPglite();
  return makePgliteExecutor(pglite).execute(sql, params);
}

export async function transaction<T>(
  fn: (tx: QueryExecutor) => Promise<T>
): Promise<T> {
  await ensureDatabaseReady();
  if (isPostgresUrl(process.env.DATABASE_URL)) {
    const pool = await getPool();
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const result = await fn(makePgClientExecutor(client));
      await client.query("COMMIT");
      return result;
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }
  const pglite = await getPglite();
  return pglite.transaction(async (tx) => fn(makePgliteExecutor(tx)));
}

export async function resetTestDatabase(): Promise<void> {
  if (globalState.__kinetixPglitePromise) {
    const pglite = await globalState.__kinetixPglitePromise;
    await pglite.close().catch(() => {});
    globalState.__kinetixPglitePromise = undefined;
  }
  globalState.__kinetixReadyPromise = undefined;
}
