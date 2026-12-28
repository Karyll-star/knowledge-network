-- Knowledge Network Whiteboard — D1 / SQLite schema
CREATE TABLE IF NOT EXISTS entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('news','question')),
  title TEXT NOT NULL,
  summary TEXT DEFAULT '',
  detail_md TEXT DEFAULT '',
  source_url TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS terms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  domain TEXT DEFAULT '',
  explanation TEXT DEFAULT '',
  attention_count INTEGER NOT NULL DEFAULT 0,
  last_attention_at TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS entry_terms (
  entry_id INTEGER NOT NULL REFERENCES entries(id) ON DELETE CASCADE,
  term_id INTEGER NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  PRIMARY KEY (entry_id, term_id)
);
CREATE TABLE IF NOT EXISTS term_relations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  from_term_id INTEGER NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  to_term_id INTEGER NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  label TEXT DEFAULT '',
  UNIQUE (from_term_id, to_term_id, label)
);
CREATE TABLE IF NOT EXISTS term_cooccurrences (
  term_a_id INTEGER NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  term_b_id INTEGER NOT NULL REFERENCES terms(id) ON DELETE CASCADE,
  count INTEGER NOT NULL DEFAULT 0,
  last_seen_at TEXT,
  PRIMARY KEY (term_a_id, term_b_id),
  CHECK (term_a_id < term_b_id)
);
CREATE TABLE IF NOT EXISTS board_meta (
  key TEXT PRIMARY KEY,
  value TEXT
);
CREATE INDEX IF NOT EXISTS idx_entries_date ON entries(date);
CREATE INDEX IF NOT EXISTS idx_entries_date_id ON entries(date, id);
CREATE INDEX IF NOT EXISTS idx_terms_domain ON terms(domain);
CREATE INDEX IF NOT EXISTS idx_terms_attention ON terms(attention_count DESC, name);
CREATE INDEX IF NOT EXISTS idx_entry_terms_term ON entry_terms(term_id);
CREATE INDEX IF NOT EXISTS idx_term_relations_to ON term_relations(to_term_id);
CREATE INDEX IF NOT EXISTS idx_term_cooccurrences_b ON term_cooccurrences(term_b_id);
