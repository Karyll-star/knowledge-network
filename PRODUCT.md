# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary user:** The owner, using the whiteboard on desktop and mobile to track daily AI news, technical Q&A notes, and evolving concept relationships.
- **Secondary audience:** External visitors and peers with whom the link is shared to browse and explore the owner's curated knowledge network.

## Product Purpose

Provide a spatial personal knowledge network that turns daily AI briefings and technical questions into an explorable, living map of concepts and articles. Success means effortless daily scanning and deep reading of Markdown notes alongside immediate visual awareness of domain attention heat and concept links — with presentation quality worthy of sharing publicly.

## Positioning

Unlike linear blog feeds or flat wiki folders, Knowledge Network Whiteboard unites two synchronized views on one continuous infinite canvas: a vertical date-ordered timeline pairing compact summary cards (left) with expandable full Obsidian-Markdown articles (right), anchored beside a hierarchical circle-packed knowledge puzzle whose node sizes grow organically with attention count and connect via co-occurrence and semantic relation links.

## Operating Context

- Daily ingestion of AI morning/evening reports (`news`) and technical inquiries (`question`) via `POST /api/entries`, automatically updating term `attention_count`, `last_attention_at`, and pairwise co-occurrences, with optional real-time sync to an Obsidian GitHub vault.
- Used in desktop browsers (pan/drag/wheel-zoom, multi-column card rows, top floating toolbar, slide-out inspector drawer) and mobile browsers (pinch-zoom, touch pan, floating action ball menu).
- Served statically from Cloudflare Workers/Pages (with D1 `/api/board`) or any static host falling back automatically to `data/board.json`.

## Capabilities and Constraints

- **Strictly preserved spatial topology:** Infinite pan/zoom whiteboard canvas with **far-left hierarchical circle-packing knowledge puzzle**, **left-of-axis summary cards (title, summary, clickable term tags)**, **center vertical date timeline axis**, and **right-of-axis article cards (collapsed to title by default, click title to expand full Obsidian Markdown with `[[wikilinks]]`, callouts, tables, code blocks, `#hashtags`, and source links)**.
- **Zero-build single-file frontend:** All HTML, CSS, and vanilla JS live in `public/index.html` with no bundler or build step required.
- **Data contract:** Fetches `/api/board` with fallback to `data/board.json`; preserves all existing interactive flows (knowledge puzzle node/domain inspection, term detail drawer with relations/co-occurrences/linked articles, attention ranking `关注榜`, quick camera navigation to `知识拼图` / `时间轴` / `全览` / `关注榜`, tap-vs-drag arbitration without accidental text selection).
- **Existing assets:** Site icons (`public/favicon.ico`, `public/icon-192.png`, `public/icon-512.png`, embedded head icon links) and real dataset (`public/data/board.json`: 17 entries across 3 dates, 67 technical terms across 14 top-level domains including Agent, 世界模型, 具身智能, 大模型, 物理, 电子, 硬件, 安全, etc.).

## Brand Commitments

- **Product name:** 知识网络白板（Knowledge Network Whiteboard）
- **Language:** Simplified Chinese UI and content, mixed with English technical terms and acronyms (e.g., JEPA, EMP, Agent, D1).

## Evidence on Hand

- Live dataset in `public/data/board.json` and `data/board.json` (17 real entries, 67 real terms, real co-occurrences and relations).
- Existing single-file application in `public/index.html` and API contract in `functions/api/`.
- No fabricated metrics, testimonials, or unshipped features.

## Product Principles

1. **Spatial topology is the product:** Keep the far-left puzzle + left-summary + center-axis + right-article whiteboard structure intact so spatial memory stays reliable across sessions.
2. **Fast scan, deep read:** Collapsed cards and summaries let the user scan a whole day at a glance; expanding an article or opening a term drawer shifts smoothly into focused long-form reading.
3. **Organic signal over decoration:** Circle size (`attention_count`), link weight (`cooccurrences` / `relations`), and entry type (`news` vs `question`) carry real informational meaning and must remain immediately legible.
4. **Personal workbench, shareable craft:** Feel crisp, responsive, and reliable for daily use while presenting with memorable editorial-grade polish when shared with others.
