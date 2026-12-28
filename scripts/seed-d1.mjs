#!/usr/bin/env node
// Generate seed SQL for D1 from data/board.json:
//   node scripts/seed-d1.mjs > seed.sql
//   npx wrangler d1 execute knowledge-network --file=seed.sql --remote
import { readFileSync } from "node:fs";
const b = JSON.parse(readFileSync("data/board.json", "utf8"));
const q = v => v == null ? "NULL" : `'${String(v).replaceAll("'", "''")}'`;
const termId = new Map(b.terms.map((t, i) => [t.name, i + 1]));
console.log("DELETE FROM term_cooccurrences; DELETE FROM term_relations;");
console.log("DELETE FROM entry_terms; DELETE FROM entries; DELETE FROM terms;");
for (const t of b.terms)
  console.log(`INSERT INTO terms (id,name,domain,explanation,attention_count,last_attention_at) VALUES (${termId.get(t.name)},${q(t.name)},${q(t.domain)},${q(t.explanation)},${t.attention_count|0},${q(t.last_attention_at)});`);
for (const e of b.entries) {
  console.log(`INSERT INTO entries (id,date,type,title,summary,detail_md,source_url,created_at,updated_at) VALUES (${e.id},${q(e.date)},${q(e.type)},${q(e.title)},${q(e.summary)},${q(e.detail_md)},${q(e.source_url)},${q(e.created_at)},${q(e.updated_at)});`);
  for (const name of e.terms || []) if (termId.has(name))
    console.log(`INSERT OR IGNORE INTO entry_terms VALUES (${e.id},${termId.get(name)});`);
}
const seenRel = new Set(), seenCo = new Set();
for (const t of b.terms) {
  for (const r of t.relations || []) {
    const k = `${r.from}|${r.to}|${r.label}`;
    if (seenRel.has(k) || !termId.has(r.from) || !termId.has(r.to)) continue; seenRel.add(k);
    console.log(`INSERT OR IGNORE INTO term_relations (from_term_id,to_term_id,label) VALUES (${termId.get(r.from)},${termId.get(r.to)},${q(r.label)});`);
  }
  for (const c of t.cooccurrences || []) {
    const a = termId.get(t.name), bb = termId.get(c.name); if (!a || !bb) continue;
    const [lo, hi] = a < bb ? [a, bb] : [bb, a], k = `${lo}|${hi}`;
    if (seenCo.has(k)) continue; seenCo.add(k);
    console.log(`INSERT OR IGNORE INTO term_cooccurrences VALUES (${lo},${hi},${c.count|0},${q(c.last_seen_at)});`);
  }
}
