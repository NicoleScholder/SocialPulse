import "server-only";

// One small query function for two backends:
// - DATABASE_URL set (Railway): real Postgres via `postgres`
// - not set (local development): embedded Postgres (PGlite) stored in .data/
type Row = Record<string, any>;
type Runner = { query: (text: string, params: unknown[]) => Promise<Row[]>; exec: (text: string) => Promise<void> };

const SCHEMA = `
create table if not exists users (
  id serial primary key,
  name text not null,
  email text not null unique,
  password_hash text not null,
  team text not null default 'artist',
  created_at timestamptz not null default now()
);
create table if not exists entries (
  id serial primary key,
  type text not null,
  title text not null,
  platforms jsonb not null default '[]',
  data jsonb not null default '{}',
  link text,
  notes text,
  status text,
  heat int,
  ai_filled boolean not null default false,
  screenshot bytea,
  screenshot_mime text,
  created_by int not null references users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists entries_type_created on entries(type, created_at desc);
create table if not exists talents (
  id serial primary key,
  roster text not null,
  handle text not null,
  stats jsonb not null default '{}',
  created_at timestamptz not null default now(),
  unique (roster, handle)
);
create table if not exists entry_talents (
  entry_id int not null references entries(id) on delete cascade,
  talent_id int not null references talents(id) on delete cascade,
  primary key (entry_id, talent_id)
);
create table if not exists brands (
  key text primary key,
  status text not null default 'neu',
  note text,
  updated_at timestamptz not null default now()
);
create table if not exists ai_usage (
  user_id int not null references users(id) on delete cascade,
  day date not null,
  count int not null default 0,
  primary key (user_id, day)
);
`;

const g = globalThis as unknown as { __spDb?: Promise<Runner> };

async function connect(): Promise<Runner> {
  const url = process.env.DATABASE_URL;
  let runner: Runner;
  if (url) {
    const postgres = (await import("postgres")).default;
    const sql = postgres(url, { max: 5, onnotice: () => {} });
    runner = {
      query: (text, params) => sql.unsafe(text, params as any[]) as unknown as Promise<Row[]>,
      exec: async (text) => {
        await sql.unsafe(text);
      },
    };
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const { mkdirSync } = await import("node:fs");
    const dir = process.env.PGLITE_DIR || "./.data/pglite";
    mkdirSync(dir, { recursive: true });
    const db = new PGlite(dir);
    runner = {
      query: async (text, params) => (await db.query<Row>(text, params as any[])).rows,
      exec: async (text) => {
        await db.exec(text);
      },
    };
  }
  await runner.exec(SCHEMA);
  if (process.env.SEED_DEMO === "1" && !url) {
    const { seedDemo } = await import("./seed-demo");
    await seedDemo(runner.query);
  }
  return runner;
}

function db() {
  if (!g.__spDb) {
    g.__spDb = connect().catch((err) => {
      g.__spDb = undefined;
      throw err;
    });
  }
  return g.__spDb;
}

export async function query<T = Row>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await db()).query(text, params) as Promise<T[]>;
}

export async function one<T = Row>(text: string, params: unknown[] = []): Promise<T | undefined> {
  return (await query<T>(text, params))[0];
}

export function toBuffer(v: unknown): Buffer | null {
  if (!v) return null;
  if (Buffer.isBuffer(v)) return v;
  if (v instanceof Uint8Array) return Buffer.from(v);
  return null;
}
