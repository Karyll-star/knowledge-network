#!/usr/bin/env node
// Sync Knowledge Network board (API or JSON snapshot) into an Obsidian folder:
//   <out>/README.md           Overview MOC (timeline + top terms + domains)
//   <out>/Entries/*.md        Article notes with merged YAML frontmatter
//   <out>/Terms/*.md          Term concept notes lighting up [[wikilinks]] & Graph View
//
// Usage:
//   node scripts/export-obsidian.mjs \
//     --source https://knowledge-network.karyllddx.workers.dev/api/board \
//     --fallback data/board.json \
//     --out "AI+/mind"

import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

function parseArgs(argv) {
  const opts = {
    source: process.env.KN_BOARD_URL || "https://knowledge-network.karyllddx.workers.dev/api/board",
    fallback: process.env.KN_FALLBACK_URL || "",
    out: process.env.TARGET_DIR || "AI+/mind",
    withTerms: true,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--source" && argv[i + 1]) opts.source = argv[++i];
    else if (a === "--fallback" && argv[i + 1]) opts.fallback = argv[++i];
    else if (a === "--out" && argv[i + 1]) opts.out = argv[++i];
    else if (a === "--entries-only") opts.withTerms = false;
  }
  return opts;
}

async function loadJsonSource(src) {
  if (/^https?:\/\//.test(src)) {
    const res = await fetch(src, {
      headers: { accept: "application/json", "user-agent": "knowledge-network-obsidian-sync" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${src}`);
    return await res.json();
  }
  return JSON.parse(readFileSync(src, "utf8"));
}

async function loadBoard(source, fallback) {
  try {
    const raw = await loadJsonSource(source);
    const board = raw.data ?? raw;
    if (!Array.isArray(board.entries) || !Array.isArray(board.terms)) {
      throw new Error("Invalid board payload: missing entries[] or terms[]");
    }
    return board;
  } catch (err) {
    if (!fallback) throw err;
    console.warn(`Primary source failed (${err.message}); trying fallback: ${fallback}`);
    const raw = await loadJsonSource(fallback);
    const board = raw.data ?? raw;
    if (!Array.isArray(board.entries) || !Array.isArray(board.terms)) {
      throw new Error("Invalid fallback board payload: missing entries[] or terms[]");
    }
    return board;
  }
}

function sanitizeFilename(name, maxLen = 80) {
  let s = String(name || "")
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/g, "");
  if (s.length > maxLen) s = s.slice(0, maxLen).trim().replace(/[. ]+$/g, "");
  return s || "untitled";
}

function sanitizeTag(tag) {
  return String(tag || "")
    .trim()
    .replace(/^#+/, "")
    .replace(/\s+/g, "-")
    .replace(/[,[\]{}:'"`<>]/g, "");
}

function yamlScalar(v) {
  if (v === null || v === undefined) return "null";
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  const s = String(v);
  if (
    s === "" ||
    /^\s|\s$/.test(s) ||
    /[\r\n:#\[\]{},&*!?|<>=%@`"']/.test(s) ||
    /^(?:true|false|null|~|yes|no|on|off)$/i.test(s) ||
    /^[+-]?\d+(\.\d+)?$/.test(s)
  ) {
    return JSON.stringify(s);
  }
  return s;
}

function parseFrontmatter(md) {
  const normalized = String(md || "").replace(/\r\n/g, "\n");
  const m = normalized.match(/^---\n([\s\S]*?)\n---(?:\n|$)/);
  if (!m) return { fm: {}, body: normalized.trim() };
  const fm = {};
  const lines = m[1].split("\n");
  let currentListKey = null;
  for (const line of lines) {
    if (/^\s*-\s+/.test(line) && currentListKey) {
      const val = line.replace(/^\s*-\s+/, "").trim().replace(/^["']|["']$/g, "");
      if (val) fm[currentListKey].push(val);
      continue;
    }
    currentListKey = null;
    const idx = line.indexOf(":");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const rawVal = line.slice(idx + 1).trim();
    if (!key) continue;
    if (rawVal === "") {
      fm[key] = [];
      currentListKey = key;
    } else if (/^\[.*\]$/.test(rawVal)) {
      const inner = rawVal.slice(1, -1).trim();
      fm[key] = inner
        ? inner.split(",").map(x => x.trim().replace(/^["']|["']$/g, "")).filter(Boolean)
        : [];
    } else {
      fm[key] = rawVal.replace(/^["']|["']$/g, "");
    }
  }
  return { fm, body: normalized.slice(m[0].length).trim() };
}

function buildFrontmatter(fields) {
  const lines = ["---"];
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null || v === "") continue;
    if (Array.isArray(v)) {
      if (!v.length) continue;
      lines.push(`${k}:`);
      for (const item of v) lines.push(`  - ${yamlScalar(item)}`);
    } else {
      lines.push(`${k}: ${yamlScalar(v)}`);
    }
  }
  lines.push("---");
  return lines.join("\n");
}

function entryStem(e) {
  const idPart = String(e.id).padStart(3, "0");
  return `${e.date || "0000-00-00"}-${idPart}-${sanitizeFilename(e.title, 72)}`;
}

function termStem(name) {
  return sanitizeFilename(name, 80);
}

function renderEntryDoc(e, termStemMap) {
  const { fm: origFm, body } = parseFrontmatter(e.detail_md);
  const origTags = Array.isArray(origFm.tags)
    ? origFm.tags
    : typeof origFm.tags === "string"
      ? origFm.tags.split(/[,\s]+/).filter(Boolean)
      : [];
  const tags = [...new Set(["knowledge-network", e.type, ...origTags].map(sanitizeTag).filter(Boolean))];
  const terms = [...new Set((e.terms || []).map(x => String(x || "").trim()).filter(Boolean))];

  const merged = {
    kn_id: e.id,
    title: e.title,
    date: e.date,
    type: e.type,
    summary: e.summary || undefined,
    source: e.source_url || undefined,
    terms: terms.length ? terms : undefined,
    tags,
    updated_at: e.updated_at || undefined,
    synced_from: "knowledge-network",
  };
  for (const [k, v] of Object.entries(origFm)) {
    if (!(k in merged) && !["kn_id", "title", "date", "type", "summary", "source", "source_url", "terms", "tags", "updated_at", "synced_from"].includes(k)) {
      merged[k] = v;
    }
  }

  const parts = [buildFrontmatter(merged), ""];
  if (!/^#\s/.test(body)) parts.push(`# ${e.title}`, "");
  if (e.summary) {
    const sumLines = String(e.summary).replace(/\r\n/g, "\n").split("\n").map(l => `> ${l}`).join("\n");
    parts.push(`> [!abstract] 概要\n${sumLines}`, "");
  }
  const metaBits = [];
  if (e.source_url) metaBits.push(`来源：[原文链接](${e.source_url})`);
  if (terms.length) {
    const links = terms.map(name => {
      const stem = termStemMap.get(name) || termStem(name);
      return stem === name ? `[[${name}]]` : `[[${stem}|${name}]]`;
    });
    metaBits.push(`关联名词：${links.join(" · ")}`);
  }
  if (metaBits.length) parts.push(metaBits.join("  \n"), "");
  if (body) parts.push(body, "");

  return parts.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function renderTermDoc(t, relatedEntries, termStemMap) {
  const stem = termStemMap.get(t.name) || termStem(t.name);
  const domainParts = (t.domain || "").split("/").map(sanitizeTag).filter(Boolean);
  const tags = [...new Set(["knowledge-network", "term", ...domainParts])];
  const lastAtt = String(t.last_attention_at || "").slice(0, 10) || undefined;

  const fm = {
    domain: t.domain || "未分类",
    attention_count: t.attention_count ?? 0,
    last_attention_at: lastAtt,
    aliases: stem !== t.name ? [t.name] : undefined,
    tags,
    synced_from: "knowledge-network",
  };

  const linkTerm = name => {
    const s = termStemMap.get(name) || termStem(name);
    return s === name ? `[[${name}]]` : `[[${s}|${name}]]`;
  };

  const parts = [
    buildFrontmatter(fm),
    "",
    `# ${t.name}`,
    "",
    `> [!info] 词条概览`,
    `> - **领域**：${t.domain || "未分类"}`,
    `> - **关注次数**：${t.attention_count ?? 0}${lastAtt ? `（最近关注：${lastAtt}）` : ""}`,
  ];
  if (t.explanation) parts.push(`> - **解释**：${t.explanation}`);
  parts.push("");

  const rels = t.relations || [];
  if (rels.length) {
    parts.push("## 语义关系", "");
    for (const r of rels) {
      const label = r.label ? `：${r.label}` : "";
      parts.push(`- ${linkTerm(r.from)} → ${linkTerm(r.to)}${label}`);
    }
    parts.push("");
  }

  const coocs = [...(t.cooccurrences || [])].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)).slice(0, 20);
  if (coocs.length) {
    parts.push("## 共现名词", "");
    for (const c of coocs) {
      parts.push(`- ${linkTerm(c.name)}（共现 ${c.count} 次）`);
    }
    parts.push("");
  }

  parts.push(`## 相关文章（${relatedEntries.length}）`, "");
  if (relatedEntries.length) {
    for (const e of relatedEntries) {
      const typeLabel = e.type === "news" ? "新闻" : "问题";
      parts.push(`- [[${entryStem(e)}|${e.title}]]（${e.date} · ${typeLabel}）`);
    }
  } else {
    parts.push("暂无关联文章。");
  }
  parts.push("");

  return parts.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function renderIndexDoc(entries, terms, termStemMap, withTerms) {
  const topDomains = new Map();
  for (const t of terms) {
    const top = (t.domain || "未分类").split("/").filter(Boolean)[0] || "未分类";
    if (!topDomains.has(top)) topDomains.set(top, []);
    topDomains.get(top).push(t);
  }
  const byDate = new Map();
  for (const e of [...entries].sort((a, b) => (b.date < a.date ? -1 : b.date > a.date ? 1 : b.id - a.id))) {
    if (!byDate.has(e.date)) byDate.set(e.date, []);
    byDate.get(e.date).push(e);
  }

  const linkTerm = name => {
    const s = termStemMap.get(name) || termStem(name);
    return s === name ? `[[${name}]]` : `[[${s}|${name}]]`;
  };

  const fm = buildFrontmatter({
    title: "知识网络白板索引",
    tags: ["knowledge-network", "moc"],
    entries_count: entries.length,
    terms_count: terms.length,
    synced_from: "knowledge-network",
  });

  const parts = [
    fm,
    "",
    "# 知识网络白板（自动同步）",
    "",
    `> 共收录 **${entries.length}** 篇文章、**${terms.length}** 个技术名词、**${topDomains.size}** 个一级领域。`,
    `> 在线白板：[knowledge-network.karyllddx.workers.dev](https://knowledge-network.karyllddx.workers.dev)`,
    "",
    "## 文章时间轴",
    "",
  ];

  for (const [date, list] of byDate) {
    parts.push(`### ${date}`, "");
    for (const e of list) {
      const typeLabel = e.type === "news" ? "新闻" : "问题";
      const sum = e.summary ? ` — ${e.summary}` : "";
      parts.push(`- [[${entryStem(e)}|${e.title}]]（${typeLabel}）${sum}`);
    }
    parts.push("");
  }

  if (withTerms && terms.length) {
    const topTerms = [...terms]
      .sort((a, b) => (b.attention_count ?? 0) - (a.attention_count ?? 0) || a.name.localeCompare(b.name))
      .slice(0, 20);
    parts.push("## 高频关注名词（Top 20）", "");
    for (const t of topTerms) {
      parts.push(`- ${linkTerm(t.name)} ×${t.attention_count ?? 0}（${t.domain || "未分类"}）`);
    }
    parts.push("");

    parts.push("## 领域导航", "");
    for (const [dom, list] of [...topDomains.entries()].sort((a, b) => b[1].length - a[1].length)) {
      const items = [...list]
        .sort((a, b) => (b.attention_count ?? 0) - (a.attention_count ?? 0))
        .map(t => linkTerm(t.name))
        .join(" · ");
      parts.push(`- **${dom}**（${list.length}）：${items}`);
    }
    parts.push("");
  }

  return parts.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function writeIfChanged(filePath, content) {
  if (existsSync(filePath)) {
    const prev = readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");
    if (prev === content) return false;
  }
  writeFileSync(filePath, content, "utf8");
  return true;
}

function cleanupStaleManagedFiles(dirPath, keepSet) {
  if (!existsSync(dirPath)) return 0;
  let removed = 0;
  for (const name of readdirSync(dirPath)) {
    if (!name.endsWith(".md") || keepSet.has(name)) continue;
    const full = join(dirPath, name);
    const head = readFileSync(full, "utf8").slice(0, 1200);
    if (/^---\r?\n[\s\S]*?\bsynced_from:\s*knowledge-network\b[\s\S]*?\r?\n---/.test(head)) {
      unlinkSync(full);
      removed++;
    }
  }
  return removed;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const board = await loadBoard(opts.source, opts.fallback);
  const entries = [...board.entries].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id));
  const terms = [...board.terms];

  const outDir = resolve(opts.out);
  const entriesDir = join(outDir, "Entries");
  const termsDir = join(outDir, "Terms");
  mkdirSync(entriesDir, { recursive: true });
  if (opts.withTerms) mkdirSync(termsDir, { recursive: true });

  // Deduplicate sanitized term filenames deterministically (case-insensitive safe on Windows/macOS, independent of volatile term IDs).
  const termStemMap = new Map();
  const stemCounts = new Map();
  for (const t of [...terms].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))) {
    const base = termStem(t.name);
    const key = base.toLowerCase();
    const count = (stemCounts.get(key) || 0) + 1;
    stemCounts.set(key, count);
    termStemMap.set(t.name, count === 1 ? base : `${base}-${count}`);
  }

  // Index term -> related entries (matching frontend logic).
  const entryMap = new Map(entries.map(e => [e.id, e]));
  const termEntries = new Map();
  const linkEntry = (name, entry) => {
    let set = termEntries.get(name);
    if (!set) { set = new Set(); termEntries.set(name, set); }
    set.add(entry);
  };
  for (const t of terms) {
    for (const id of t.entry_ids || []) {
      const e = entryMap.get(id);
      if (e) linkEntry(t.name, e);
    }
  }
  const wikiRe = /\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g;
  for (const e of entries) {
    for (const name of e.terms || []) linkEntry(name, e);
    if (e.detail_md) {
      wikiRe.lastIndex = 0;
      let m;
      while ((m = wikiRe.exec(e.detail_md)) !== null) {
        const name = m[1].trim();
        if (termStemMap.has(name)) linkEntry(name, e);
      }
    }
  }

  let written = 0, unchanged = 0, removed = 0;
  const keepEntries = new Set();
  for (const e of entries) {
    const filename = `${entryStem(e)}.md`;
    keepEntries.add(filename);
    const md = renderEntryDoc(e, termStemMap);
    if (writeIfChanged(join(entriesDir, filename), md)) written++;
    else unchanged++;
  }
  removed += cleanupStaleManagedFiles(entriesDir, keepEntries);

  if (opts.withTerms) {
    const keepTerms = new Set();
    for (const t of terms) {
      const filename = `${termStemMap.get(t.name)}.md`;
      keepTerms.add(filename);
      const related = [...(termEntries.get(t.name) || [])].sort((a, b) =>
        b.date < a.date ? -1 : b.date > a.date ? 1 : b.id - a.id
      );
      const md = renderTermDoc(t, related, termStemMap);
      if (writeIfChanged(join(termsDir, filename), md)) written++;
      else unchanged++;
    }
    removed += cleanupStaleManagedFiles(termsDir, keepTerms);
  }

  const indexMd = renderIndexDoc(entries, terms, termStemMap, opts.withTerms);
  if (writeIfChanged(join(outDir, "README.md"), indexMd)) written++;
  else unchanged++;

  console.log(
    `Obsidian sync complete -> ${outDir}: ${entries.length} entries, ${opts.withTerms ? terms.length : 0} terms (written=${written}, unchanged=${unchanged}, removed=${removed})`
  );
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
