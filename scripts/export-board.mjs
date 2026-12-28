#!/usr/bin/env node
// Refresh the static snapshot data/board.json (+ public/data/board.json).
// Usage:
//   node scripts/export-board.mjs [source]
// source can be:
//   - a get_board export JSON file (default: ./board-export.json), shape
//     {data:{entries,terms}} or {entries,terms}
//   - an http(s) URL of a deployed /api/board endpoint
// The snapshot is the frontend fallback when /api/board is unavailable
// (e.g. GitHub Pages / plain static hosting).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const src = process.argv[2] || "board-export.json";
let raw;
if (/^https?:\/\//.test(src)) {
  const res = await fetch(src);
  if (!res.ok) throw new Error(`fetch ${src} failed: ${res.status}`);
  raw = await res.json();
} else {
  raw = JSON.parse(readFileSync(src, "utf8"));
}
const board = raw.data ?? raw;
if (!Array.isArray(board.entries) || !Array.isArray(board.terms))
  throw new Error("source must contain entries[] and terms[]");
board.entries.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : a.id - b.id);
const payload = { generated_at: new Date().toISOString().slice(0, 10), ...board };
const pretty = JSON.stringify(payload, null, 1);
const minified = JSON.stringify(payload);
mkdirSync("data", { recursive: true }); mkdirSync("public/data", { recursive: true });
writeFileSync("data/board.json", pretty);
writeFileSync("public/data/board.json", minified);
console.log(`snapshot refreshed: ${board.entries.length} entries, ${board.terms.length} terms (public ${minified.length} B, saved ${pretty.length - minified.length} B)`);
