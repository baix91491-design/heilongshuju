import { env } from "cloudflare:workers";

type IncomingRecord = {
  name?: string;
  category?: string;
  country?: string;
  quantity?: number;
  source?: string;
  date?: string;
};

async function ensureSchema() {
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS data_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      country TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 0,
      source TEXT NOT NULL DEFAULT '',
      record_date TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_data_records_country_category ON data_records(country, category)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_data_records_created_at ON data_records(created_at)"),
  ]);
}

export async function GET() {
  await ensureSchema();
  const result = await env.DB.prepare(`SELECT id, name, category, country, quantity, source, record_date AS date
    FROM data_records ORDER BY id DESC LIMIT 5000`).all();
  return Response.json({ records: result.results });
}

export async function POST(request: Request) {
  await ensureSchema();
  const payload = await request.json() as { records?: IncomingRecord[] };
  const records = (payload.records || []).slice(0, 5000).filter((item) => item.name?.trim() && item.country?.trim());
  if (!records.length) return Response.json({ error: "没有可导入的数据" }, { status: 400 });
  const statements = records.map((item) => env.DB.prepare(`INSERT INTO data_records
    (name, category, country, quantity, source, record_date) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(item.name!.trim(), item.category?.trim() || "未分类", item.country!.trim(), Math.max(0, Number(item.quantity) || 0), item.source?.trim() || "", item.date?.trim() || ""));
  await env.DB.batch(statements);
  return Response.json({ imported: records.length }, { status: 201 });
}
