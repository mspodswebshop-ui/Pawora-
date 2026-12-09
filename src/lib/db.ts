import { neon } from "@neondatabase/serverless";

/**
 * Databaseverbinding (Neon Postgres via HTTP).
 * Zonder DATABASE_URL valt de winkel terug op tijdelijke opslag in het geheugen
 * (handig lokaal, maar bestellingen verdwijnen dan bij een herstart).
 */
type Sql = ReturnType<typeof neon>;

const g = globalThis as unknown as { __shopSql?: Sql | null; __shopSchema?: Promise<void> };

export function getSql(): Sql | null {
  if (g.__shopSql === undefined) {
    const url = process.env.DATABASE_URL;
    g.__shopSql = url ? neon(url) : null;
  }
  return g.__shopSql;
}

/** Maakt de tabellen aan als ze nog niet bestaan (eenmalig per serverproces). */
export function ensureSchema(sql: Sql): Promise<void> {
  g.__shopSchema ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS orders (
      id text PRIMARY KEY,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      status text NOT NULL,
      email text NOT NULL,
      payment_ref text,
      supplier_order_id text,
      data jsonb NOT NULL
    )`;
    await sql`CREATE INDEX IF NOT EXISTS orders_payment_ref_idx ON orders (payment_ref)`;
    await sql`CREATE INDEX IF NOT EXISTS orders_supplier_order_idx ON orders (supplier_order_id)`;
    await sql`CREATE TABLE IF NOT EXISTS kv (
      key text PRIMARY KEY,
      value jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`;
  })().catch((err) => {
    g.__shopSchema = undefined;
    throw err;
  });
  return g.__shopSchema;
}

/* ---------- eenvoudige sleutel/waarde-opslag (bv. voor het CJ-token) ---------- */

const kvStore = globalThis as unknown as { __shopKv?: Map<string, unknown> };
const memoryKv = (kvStore.__shopKv ??= new Map<string, unknown>());

export async function kvGet<T>(key: string): Promise<T | undefined> {
  const sql = getSql();
  if (!sql) return memoryKv.get(key) as T | undefined;
  await ensureSchema(sql);
  const rows = (await sql`SELECT value FROM kv WHERE key = ${key}`) as { value: T }[];
  return rows[0]?.value;
}

export async function kvSet(key: string, value: unknown): Promise<void> {
  const sql = getSql();
  if (!sql) {
    memoryKv.set(key, value);
    return;
  }
  await ensureSchema(sql);
  await sql`INSERT INTO kv (key, value, updated_at) VALUES (${key}, ${JSON.stringify(value)}::jsonb, now())
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`;
}
