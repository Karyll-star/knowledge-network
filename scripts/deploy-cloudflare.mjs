#!/usr/bin/env node
// Auto-deploy to Cloudflare (GitHub Actions): single Worker + D1.
//   node scripts/deploy-cloudflare.mjs
// Env: CLOUDFLARE_API_TOKEN (required), CLOUDFLARE_ACCOUNT_ID (required).
// Mirrors the manual deploy: embed public/index.html + functions/api/_lib.js
// into one Worker (routes /, /api/board, /api/entries, /api/terms,
// /data/board.json), reseed D1 fully from data/board.json, upload Worker.
// ADMIN_TOKEN is NOT in the repo: existing secret bindings on the live
// Worker are preserved via metadata.keep_bindings, never overwritten.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const API = "https://api.cloudflare.com/client/v4";
const SCRIPT = "knowledge-network";
const DB_NAME = "knowledge-network";
const TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const ACCT = process.env.CLOUDFLARE_ACCOUNT_ID;
if (!TOKEN || !ACCT) {
  console.error("missing CLOUDFLARE_API_TOKEN / CLOUDFLARE_ACCOUNT_ID");
  process.exit(1);
}

async function call(method, path, body, raw, contentType = "application/json") {
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": contentType },
    body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}
function die(step, { status, data }) {
  console.error(JSON.stringify({ ok: false, step, status, errors: data.errors }));
  process.exit(1);
}
async function d1Query(dbId, sql) {
  const r = await call("POST", `/accounts/${ACCT}/d1/database/${dbId}/query`, { sql });
  if (r.status !== 200 || !r.data.success) die("d1_query", r);
  return r.data.result;
}
async function runBatched(dbId, statements, label) {
  let batch = [], size = 0, sent = 0;
  const flush = async () => {
    if (!batch.length) return;
    await d1Query(dbId, batch.join(";\n") + ";");
    sent += batch.length; batch = []; size = 0;
  };
  for (let st of statements) {
    st = st.trim().replace(/;$/, "");
    if (!st) continue;
    if (size + Buffer.byteLength(st) > 60000 && batch.length) await flush();
    batch.push(st); size += Buffer.byteLength(st);
  }
  await flush();
  console.error(`${label}: ${sent} statements executed`);
}

// Seed statements from data/board.json (same logic as scripts/seed-d1.mjs).
function seedStatements() {
  const b = JSON.parse(readFileSync(join(ROOT, "data/board.json"), "utf8"));
  const q = v => v == null ? "NULL" : `'${String(v).replaceAll("'", "''")}'`;
  const termId = new Map(b.terms.map((t, i) => [t.name, i + 1]));
  const out = [
    "DELETE FROM term_cooccurrences", "DELETE FROM term_relations",
    "DELETE FROM entry_terms", "DELETE FROM entries", "DELETE FROM terms",
  ];
  for (const t of b.terms)
    out.push(`INSERT INTO terms (id,name,domain,explanation,attention_count,last_attention_at) VALUES (${termId.get(t.name)},${q(t.name)},${q(t.domain)},${q(t.explanation)},${t.attention_count | 0},${q(t.last_attention_at)})`);
  for (const e of b.entries) {
    out.push(`INSERT INTO entries (id,date,type,title,summary,detail_md,source_url,created_at,updated_at) VALUES (${e.id},${q(e.date)},${q(e.type)},${q(e.title)},${q(e.summary)},${q(e.detail_md)},${q(e.source_url)},${q(e.created_at)},${q(e.updated_at)})`);
    for (const name of e.terms || []) if (termId.has(name))
      out.push(`INSERT OR IGNORE INTO entry_terms VALUES (${e.id},${termId.get(name)})`);
  }
  const seenRel = new Set(), seenCo = new Set();
  for (const t of b.terms) {
    for (const r of t.relations || []) {
      const k = `${r.from}|${r.to}|${r.label}`;
      if (seenRel.has(k) || !termId.has(r.from) || !termId.has(r.to)) continue;
      seenRel.add(k);
      out.push(`INSERT OR IGNORE INTO term_relations (from_term_id,to_term_id,label) VALUES (${termId.get(r.from)},${termId.get(r.to)},${q(r.label)})`);
    }
    for (const c of t.cooccurrences || []) {
      const a = termId.get(t.name), bb = termId.get(c.name);
      if (!a || !bb) continue;
      const [lo, hi] = a < bb ? [a, bb] : [bb, a], k = `${lo}|${hi}`;
      if (seenCo.has(k)) continue;
      seenCo.add(k);
      out.push(`INSERT OR IGNORE INTO term_cooccurrences VALUES (${lo},${hi},${c.count | 0},${q(c.last_seen_at)})`);
    }
  }
  return out;
}

function loadFontAssets() {
  const dir = join(ROOT, "public/fonts");
  const assets = {};
  if (!existsSync(dir)) return assets;
  for (const name of readdirSync(dir)) {
    if (!name.endsWith(".woff2")) continue;
    assets[`/fonts/${name}`] = readFileSync(join(dir, name)).toString("base64");
  }
  return assets;
}

function buildWorker() {
  const html = readFileSync(join(ROOT, "public/index.html"), "utf8");
  const fonts = loadFontAssets();
  let lib = readFileSync(join(ROOT, "functions/api/_lib.js"), "utf8");
  lib = lib.replace(/^export (?=(const|function|async function) )/gm, "");
  const worker = lib + `
const INDEX_HTML = __INDEX_HTML__;
const FONT_ASSETS = __FONT_ASSETS__;
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    try {
      if (path === "/" || path === "/index.html")
        return new Response(INDEX_HTML, { headers: { "content-type": "text/html; charset=utf-8" } });
      if ((request.method === "GET" || request.method === "HEAD") && Object.prototype.hasOwnProperty.call(FONT_ASSETS, path)) {
        const headers = { "content-type": "font/woff2", "cache-control": "public, max-age=31536000, immutable" };
        if (request.method === "HEAD") return new Response(null, { headers });
        const bytes = Uint8Array.from(atob(FONT_ASSETS[path]), c => c.charCodeAt(0));
        return new Response(bytes, { headers });
      }
      if (path === "/api/board" && request.method === "GET")
        return json(await getBoard(env.DB), 200, request, true);
      if (path === "/api/terms" && request.method === "GET")
        return json({ terms: await getTerms(env.DB) }, 200, request, true);
      if (path === "/data/board.json" && request.method === "GET")
        return json(await getBoard(env.DB), 200, request, true);
      if (path === "/api/entries" && request.method === "POST") {
        const denied = requireAdmin(request, env);
        if (denied) return denied;
        let body; try { body = await request.json(); }
        catch { return json({ error: "invalid JSON" }, 400); }
        return addEntry(env.DB, body, { env, waitUntil: ctx.waitUntil.bind(ctx) });
      }
      return json({ error: "not found" }, 404);
    } catch (e) {
      return json({ error: String(e && e.message || e) }, 500);
    }
  }
};
`;
  return worker
    .replace("__INDEX_HTML__", () => JSON.stringify(html))
    .replace("__FONT_ASSETS__", () => JSON.stringify(fonts));
}

async function main() {
  // 1. D1 database create/reuse
  let r = await call("GET", `/accounts/${ACCT}/d1/database?per_page=100`);
  if (r.status !== 200) die("d1_list", r);
  let dbId = (r.data.result || []).find(d => d.name === DB_NAME)?.uuid;
  if (!dbId) {
    r = await call("POST", `/accounts/${ACCT}/d1/database`, { name: DB_NAME });
    if (![200, 201].includes(r.status) || !r.data.success) die("d1_create", r);
    dbId = r.data.result.uuid;
  }
  console.error(`d1: ${DB_NAME} ${dbId}`);

  // 2. schema + full reseed from data/board.json
  const schema = readFileSync(join(ROOT, "schema.sql"), "utf8");
  const schemaStmts = schema.split(";\n").map(s =>
    s.split("\n").filter(l => !l.trim().startsWith("--")).join("\n"));
  await runBatched(dbId, schemaStmts, "schema");
  await runBatched(dbId, seedStatements(), "seed");
  const counts = await d1Query(dbId,
    "SELECT (SELECT COUNT(*) FROM entries) AS entries, (SELECT COUNT(*) FROM terms) AS terms");
  console.error(`counts: ${JSON.stringify(counts[0]?.results?.[0])}`);

  // 3. preserve existing non-secret bindings; secrets kept via keep_bindings
  const bindings = [{ type: "d1", name: "DB", id: dbId }];
  r = await call("GET", `/accounts/${ACCT}/workers/scripts/${SCRIPT}/settings`);
  if (r.status === 200) {
    for (const b of r.data.result?.bindings || []) {
      if (b.name === "DB" || b.type === "secret_text" || b.type === "secret_key") continue;
      bindings.push(b);
    }
    console.error(`preserving bindings: ${bindings.map(b => b.name).join(", ")} + existing secrets`);
  } else {
    console.error("no existing worker settings (first deploy?)");
  }

  // 4. upload worker (multipart)
  const metadata = {
    main_module: "worker.js",
    compatibility_date: "2026-12-01",
    bindings,
    keep_bindings: ["secret_text", "secret_key"],
  };
  const form = new FormData();
  form.append("metadata", new Blob([JSON.stringify(metadata)], { type: "application/json" }));
  form.append("worker.js", new Blob([buildWorker()], { type: "application/javascript+module" }), "worker.js");
  const res = await fetch(`${API}/accounts/${ACCT}/workers/scripts/${SCRIPT}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: form,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status !== 200 || !data.success) die("worker_upload", { status: res.status, data });
  console.error("worker uploaded");

  // 5. keep workers.dev subdomain enabled (custom domain binding untouched)
  r = await call("POST", `/accounts/${ACCT}/workers/scripts/${SCRIPT}/subdomain`, { enabled: true });
  if (r.status !== 200 || !r.data.success) die("subdomain_enable", r);

  console.log(JSON.stringify({ ok: true, d1_id: dbId, counts: counts[0]?.results?.[0] ?? null }));
}
main().catch(e => { console.error(e); process.exit(1); });
