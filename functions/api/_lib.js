// Shared board logic for Cloudflare Pages Functions (D1 binding: env.DB).
// Rules mirrored from the original whiteboard:
//  - add_entry mentioning a term (terms list or [[wikilink]] hit) => attention_count +1 (deduped per entry)
//  - two terms in the same entry => cooccurrence +1 (deduped per entry)
//  - auto-created terms start at attention_count 1 via the +1 above

function weakEtag(str) {
  let h1 = 0x811c9dc5, h2 = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193);
    h2 = Math.imul(h2 ^ (c + i), 0x01000193);
  }
  return `W/"${str.length.toString(36)}-${(h1 >>> 0).toString(36)}-${(h2 >>> 0).toString(36)}"`;
}

export const json = (data, status = 200, request = null, cacheable = false) => {
  const body = JSON.stringify(data);
  if (cacheable && status === 200) {
    const etag = weakEtag(body);
    if (request && request.headers.get("if-none-match") === etag) {
      return new Response(null, { status: 304, headers: { etag, "cache-control": "no-cache" } });
    }
    return new Response(body, {
      status,
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-cache",
        etag,
      },
    });
  }
  return new Response(body, {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
};

function timingSafeEqual(a, b) {
  const len = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < len; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

export function requireAdmin(request, env) {
  const token = env.ADMIN_TOKEN;
  if (!token) return json({ error: "ADMIN_TOKEN not configured" }, 503);
  const auth = request.headers.get("authorization") || "";
  if (!timingSafeEqual(auth, `Bearer ${token}`)) return json({ error: "unauthorized" }, 401);
  return null;
}

function assembleTerms(terms, links, rels, coocs, entryTerms = null) {
  const termEntries = new Map();
  for (const l of links) {
    if (entryTerms) {
      let arr = entryTerms.get(l.entry_id);
      if (!arr) { arr = []; entryTerms.set(l.entry_id, arr); }
      arr.push(l.name);
    }
    let tArr = termEntries.get(l.name);
    if (!tArr) { tArr = []; termEntries.set(l.name, tArr); }
    tArr.push(l.entry_id);
  }

  const relsByTerm = new Map();
  for (const r of rels) {
    let fromArr = relsByTerm.get(r.from);
    if (!fromArr) { fromArr = []; relsByTerm.set(r.from, fromArr); }
    fromArr.push(r);
    if (r.to !== r.from) {
      let toArr = relsByTerm.get(r.to);
      if (!toArr) { toArr = []; relsByTerm.set(r.to, toArr); }
      toArr.push(r);
    }
  }

  const coocsByTerm = new Map();
  for (const c of coocs) {
    let aArr = coocsByTerm.get(c.a);
    if (!aArr) { aArr = []; coocsByTerm.set(c.a, aArr); }
    aArr.push({ name: c.b, count: c.count, last_seen_at: c.last_seen_at });
    let bArr = coocsByTerm.get(c.b);
    if (!bArr) { bArr = []; coocsByTerm.set(c.b, bArr); }
    bArr.push({ name: c.a, count: c.count, last_seen_at: c.last_seen_at });
  }

  for (const t of terms) {
    t.entry_ids = termEntries.get(t.name) || [];
    t.relations = relsByTerm.get(t.name) || [];
    t.cooccurrences = coocsByTerm.get(t.name) || [];
  }
  return terms;
}

const SQL_TERMS = "SELECT id,name,domain,explanation,attention_count,last_attention_at FROM terms ORDER BY attention_count DESC,name";
const SQL_LINKS = "SELECT et.entry_id, t.name FROM entry_terms et JOIN terms t ON t.id=et.term_id";
const SQL_RELS = `SELECT f.name AS "from", tt.name AS "to", r.label FROM term_relations r
  JOIN terms f ON f.id=r.from_term_id JOIN terms tt ON tt.id=r.to_term_id`;
const SQL_COOCS = `SELECT a.name AS a, b.name AS b, c.count, c.last_seen_at FROM term_cooccurrences c
  JOIN terms a ON a.id=c.term_a_id JOIN terms b ON b.id=c.term_b_id`;

export async function getBoard(db) {
  const [entriesRes, termsRes, linksRes, relsRes, coocsRes] = await db.batch([
    db.prepare("SELECT id,date,type,title,summary,detail_md,source_url,created_at,updated_at FROM entries ORDER BY date,id"),
    db.prepare(SQL_TERMS),
    db.prepare(SQL_LINKS),
    db.prepare(SQL_RELS),
    db.prepare(SQL_COOCS),
  ]);
  const entries = entriesRes.results;
  const entryTerms = new Map();
  const terms = assembleTerms(termsRes.results, linksRes.results, relsRes.results, coocsRes.results, entryTerms);
  for (const e of entries) e.terms = entryTerms.get(e.id) || [];
  return { entries, terms };
}

export async function getTerms(db) {
  const [termsRes, linksRes, relsRes, coocsRes] = await db.batch([
    db.prepare(SQL_TERMS),
    db.prepare(SQL_LINKS),
    db.prepare(SQL_RELS),
    db.prepare(SQL_COOCS),
  ]);
  return assembleTerms(termsRes.results, linksRes.results, relsRes.results, coocsRes.results);
}

const BATCH_CHUNK = 500;
async function runBatched(db, stmts) {
  for (let i = 0; i < stmts.length; i += BATCH_CHUNK) {
    await db.batch(stmts.slice(i, i + BATCH_CHUNK));
  }
}

export async function triggerObsidianSync(env, payload = {}) {
  const repo = String(env?.OBSIDIAN_GITHUB_REPO || "").trim();
  const token = String(env?.OBSIDIAN_GITHUB_TOKEN || "").trim();
  if (!repo || !token) return { triggered: false, reason: "not_configured" };
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/dispatches`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        accept: "application/vnd.github+json",
        "x-github-api-version": "2022-11-28",
        "user-agent": "knowledge-network-worker",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        event_type: "knowledge-network-updated",
        client_payload: payload,
      }),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`obsidian dispatch failed (${res.status}): ${detail.slice(0, 200)}`);
      return { triggered: false, status: res.status };
    }
    return { triggered: true, status: res.status };
  } catch (err) {
    console.error("obsidian dispatch error:", err);
    return { triggered: false, error: String(err?.message || err) };
  }
}

export async function addEntry(db, body, ctx = {}) {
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
  for (const t of Array.isArray(terms) ? terms : []) {
    const rawName = typeof t === "string" ? t : t?.name;
    const name = String(rawName || "").trim();
    if (!name) continue;
    mentioned.set(name, typeof t === "string" ? { name } : { ...t, name });
  }

  const wikiCandidates = [];
  const seenWiki = new Set();
  for (const m of String(detail_md).matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) {
    const name = m[1].trim();
    if (name && !mentioned.has(name) && !seenWiki.has(name)) {
      seenWiki.add(name);
      wikiCandidates.push(name);
    }
  }
  if (wikiCandidates.length) {
    const chunkStmts = [];
    for (let i = 0; i < wikiCandidates.length; i += 90) {
      const chunk = wikiCandidates.slice(i, i + 90);
      const placeholders = chunk.map((_, idx) => `?${idx + 1}`).join(",");
      chunkStmts.push(db.prepare(`SELECT name FROM terms WHERE name IN (${placeholders})`).bind(...chunk));
    }
    const existingResults = await db.batch(chunkStmts);
    for (const res of existingResults) {
      for (const row of res.results || []) mentioned.set(row.name, { name: row.name });
    }
  }

  let termsTouched = 0;
  const mentionedList = [...mentioned.values()];
  if (mentionedList.length) {
    // Batch upsert all mentioned terms and retrieve their IDs in one roundtrip.
    const upsertSql = `INSERT INTO terms (name,domain,explanation,attention_count,last_attention_at)
     VALUES (?1,?2,?3,1,?4)
     ON CONFLICT(name) DO UPDATE SET
       domain=CASE WHEN excluded.domain<>'' THEN excluded.domain ELSE terms.domain END,
       explanation=CASE WHEN excluded.explanation<>'' THEN excluded.explanation ELSE terms.explanation END,
       attention_count=terms.attention_count+1,
       last_attention_at=excluded.last_attention_at
     RETURNING id`;
    const upsertStmts = mentionedList.map(t =>
      db.prepare(upsertSql).bind(t.name, t.domain || "", t.explanation || "", now)
    );
    const upsertResults = await db.batch(upsertStmts);
    const termIds = [];
    for (const res of upsertResults) {
      const row = res.results?.[0];
      if (row?.id != null) termIds.push(row.id);
    }

    // Batch entry_terms and pairwise cooccurrences into minimal D1 roundtrips.
    const sorted = [...new Set(termIds)].sort((a, b) => a - b);
    termsTouched = sorted.length;
    const linkSql = "INSERT OR IGNORE INTO entry_terms (entry_id,term_id) VALUES (?1,?2)";
    const coocSql = `INSERT INTO term_cooccurrences (term_a_id,term_b_id,count,last_seen_at) VALUES (?1,?2,1,?3)
     ON CONFLICT(term_a_id,term_b_id) DO UPDATE SET count=count+1,last_seen_at=excluded.last_seen_at`;
    const writeStmts = [];
    for (const tid of sorted) {
      writeStmts.push(db.prepare(linkSql).bind(entryId, tid));
    }
    for (let i = 0; i < sorted.length; i++) {
      for (let j = i + 1; j < sorted.length; j++) {
        writeStmts.push(db.prepare(coocSql).bind(sorted[i], sorted[j], now));
      }
    }
    await runBatched(db, writeStmts);
  }

  const { env, waitUntil } = ctx || {};
  const canDispatch = Boolean(env?.OBSIDIAN_GITHUB_REPO && env?.OBSIDIAN_GITHUB_TOKEN);
  if (canDispatch) {
    const task = triggerObsidianSync(env, {
      entry_id: entryId,
      date,
      type,
      title,
      terms_touched: termsTouched,
      triggered_at: now,
    });
    if (typeof waitUntil === "function") waitUntil(task);
    else await task;
  }

  return json({
    ok: true,
    id: entryId,
    terms_touched: termsTouched,
    obsidian_sync: canDispatch ? "dispatched" : "disabled",
  }, 201);
}
