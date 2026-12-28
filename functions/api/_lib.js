// Shared board logic for Cloudflare Pages Functions (D1 binding: env.DB).
// Rules mirrored from the original whiteboard:
//  - add_entry mentioning a term (terms list or [[wikilink]] hit) => attention_count +1 (deduped per entry)
//  - two terms in the same entry => cooccurrence +1 (deduped per entry)
//  - auto-created terms start at attention_count 1 via the +1 above

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

export function requireAdmin(request, env) {
  const token = env.ADMIN_TOKEN;
  if (!token) return json({ error: "ADMIN_TOKEN not configured" }, 503);
  const auth = request.headers.get("authorization") || "";
  if (auth !== `Bearer ${token}`) return json({ error: "unauthorized" }, 401);
  return null;
}

export async function getBoard(db) {
  const entries = (await db.prepare(
    "SELECT id,date,type,title,summary,detail_md,source_url,created_at,updated_at FROM entries ORDER BY date,id"
  ).all()).results;
  const terms = (await db.prepare(
    "SELECT id,name,domain,explanation,attention_count,last_attention_at FROM terms ORDER BY attention_count DESC,name"
  ).all()).results;
  const links = (await db.prepare(
    "SELECT et.entry_id, t.name FROM entry_terms et JOIN terms t ON t.id=et.term_id"
  ).all()).results;
  const rels = (await db.prepare(
    `SELECT f.name AS "from", tt.name AS "to", r.label FROM term_relations r
     JOIN terms f ON f.id=r.from_term_id JOIN terms tt ON tt.id=r.to_term_id`
  ).all()).results;
  const coocs = (await db.prepare(
    `SELECT a.name AS a, b.name AS b, c.count, c.last_seen_at FROM term_cooccurrences c
     JOIN terms a ON a.id=c.term_a_id JOIN terms b ON b.id=c.term_b_id`
  ).all()).results;

  const entryTerms = new Map(), termEntries = new Map();
  for (const l of links) {
    if (!entryTerms.has(l.entry_id)) entryTerms.set(l.entry_id, []);
    entryTerms.get(l.entry_id).push(l.name);
    if (!termEntries.has(l.name)) termEntries.set(l.name, []);
    termEntries.get(l.name).push(l.entry_id);
  }
  for (const e of entries) e.terms = entryTerms.get(e.id) || [];
  for (const t of terms) {
    t.entry_ids = termEntries.get(t.name) || [];
    t.relations = rels.filter(r => r.from === t.name || r.to === t.name);
    t.cooccurrences = coocs.flatMap(c =>
      c.a === t.name ? [{ name: c.b, count: c.count, last_seen_at: c.last_seen_at }]
      : c.b === t.name ? [{ name: c.a, count: c.count, last_seen_at: c.last_seen_at }] : []);
  }
  return { entries, terms };
}

async function upsertTerm(db, term, now) {
  const name = typeof term === "string" ? term : term.name;
  if (!name) return null;
  await db.prepare(
    `INSERT INTO terms (name,domain,explanation,attention_count,last_attention_at)
     VALUES (?1,?2,?3,1,?4)
     ON CONFLICT(name) DO UPDATE SET
       domain=CASE WHEN excluded.domain<>'' THEN excluded.domain ELSE terms.domain END,
       explanation=CASE WHEN excluded.explanation<>'' THEN excluded.explanation ELSE terms.explanation END,
       attention_count=terms.attention_count+1,
       last_attention_at=excluded.last_attention_at`
  ).bind(name, term.domain || "", term.explanation || "", now).run();
  const row = await db.prepare("SELECT id FROM terms WHERE name=?1").bind(name).first();
  return row.id;
}

export async function addEntry(db, body) {
  const { date, type, title, summary = "", detail_md = "", source_url = null, terms = [] } = body || {};
  if (!date || !title || !["news", "question"].includes(type))
    return json({ error: "date, title and type(news|question) are required" }, 400);
  const now = new Date().toISOString();
  const ins = await db.prepare(
    "INSERT INTO entries (date,type,title,summary,detail_md,source_url,created_at,updated_at) VALUES (?1,?2,?3,?4,?5,?6,?7,?7)"
  ).bind(date, type, title, summary, detail_md, source_url, now).run();
  const entryId = ins.meta.last_row_id;

  // Collect mentioned terms: explicit list + [[wikilink]] hits on existing terms.
  const mentioned = new Map();
  for (const t of terms) mentioned.set(typeof t === "string" ? t : t.name, t);
  const wiki = [...String(detail_md).matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)].map(m => m[1].trim());
  for (const name of wiki) {
    if (mentioned.has(name)) continue;
    const exists = await db.prepare("SELECT id FROM terms WHERE name=?1").bind(name).first();
    if (exists) mentioned.set(name, name);
  }

  const termIds = [];
  for (const t of mentioned.values()) {
    const id = await upsertTerm(db, t, now);
    if (id) termIds.push(id);
  }
  for (const tid of termIds)
    await db.prepare("INSERT OR IGNORE INTO entry_terms (entry_id,term_id) VALUES (?1,?2)")
      .bind(entryId, tid).run();
  // Cooccurrences: every pair in this entry +1.
  const sorted = [...new Set(termIds)].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i++)
    for (let j = i + 1; j < sorted.length; j++)
      await db.prepare(
        `INSERT INTO term_cooccurrences (term_a_id,term_b_id,count,last_seen_at) VALUES (?1,?2,1,?3)
         ON CONFLICT(term_a_id,term_b_id) DO UPDATE SET count=count+1,last_seen_at=excluded.last_seen_at`
      ).bind(sorted[i], sorted[j], now).run();

  return json({ ok: true, id: entryId, terms_touched: sorted.length }, 201);
}
