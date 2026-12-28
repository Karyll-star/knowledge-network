---
name: Knowledge Network Whiteboard
description: A Mineral Scientific Monograph design system pairing a deep slate-indigo command shell, cool drafting-slate coordinate canvas, high-contrast reading sheets, and mineral-pigment domain coding.
colors:
  cobalt-accent: "#2347C5"
  cobalt-deep: "#1A37A1"
  cobalt-wash: "#E7EEFC"
  cobalt-hairline: "#BDD0F6"
  slate-indigo: "#162032"
  slate-indigo-hover: "#22314A"
  terracotta-signal: "#B84222"
  terracotta-wash: "#FAECE7"
  terracotta-hairline: "#E8C2B4"
  malachite-teal: "#1F665E"
  amethyst-slate: "#68498E"
  ochre-bronze: "#8F6118"
  garnet-rose: "#9B445A"
  cerulean-slate: "#2E5F73"
  moss-viridian: "#486B43"
  verdigris-wash: "#E8F4EF"
  verdigris-ink: "#165445"
  amber-wash: "#FDF3E4"
  amber-ink: "#7D4B10"
  drafting-slate: "#E6E9EF"
  paper-white: "#FFFFFF"
  archival-vellum: "#F8F9FB"
  cool-fog: "#EEF1F6"
  obsidian-ink: "#0F172A"
  graphite-body: "#263244"
  slate-muted: "#526073"
  chrome-ink: "#F5F7FA"
  chrome-text: "#D6DFEC"
  chrome-muted: "#A6B5CA"
  focus-ice: "#93B4FF"
  rule-line: "#CDD4DF"
  rule-strong: "#AEB8C7"
typography:
  display:
    fontFamily: "Bricolage Grotesque, PingFang SC, Noto Sans SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "21px"
    fontWeight: 700
    lineHeight: 1.38
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "Bricolage Grotesque, PingFang SC, Noto Sans SC, Hiragino Sans GB, Microsoft YaHei, sans-serif"
    fontSize: "18.5px"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.012em"
  title:
    fontFamily: "PingFang SC, Noto Sans SC, Hiragino Sans GB, Microsoft YaHei, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.4
  body:
    fontFamily: "PingFang SC, Noto Sans SC, Hiragino Sans GB, Microsoft YaHei, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.8
  label:
    fontFamily: "PingFang SC, Noto Sans SC, Hiragino Sans GB, Microsoft YaHei, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.01em"
  mono-date:
    fontFamily: "JetBrains Mono, Cascadia Mono, SFMono-Regular, Consolas, monospace"
    fontSize: "21px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
    fontFeature: "tnum"
  mono-readout:
    fontFamily: "JetBrains Mono, Cascadia Mono, SFMono-Regular, Consolas, monospace"
    fontSize: "11.5px"
    fontWeight: 600
    lineHeight: 1.4
    fontFeature: "tnum"
rounded:
  xs: "4px"
  sm: "6px"
  md: "8px"
  card: "10px"
  menu: "12px"
  fab: "14px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "20px"
  gutter: "28px"
  grid: "32px"
  block: "74px"
components:
  command-bar:
    backgroundColor: "{colors.slate-indigo}"
    textColor: "{colors.chrome-ink}"
    rounded: "{rounded.card}"
    padding: "6px 8px 6px 14px"
  nav-button:
    backgroundColor: "transparent"
    textColor: "{colors.chrome-text}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
  nav-button-hover:
    backgroundColor: "{colors.slate-indigo-hover}"
    textColor: "{colors.paper-white}"
  nav-button-active:
    backgroundColor: "{colors.cobalt-accent}"
    textColor: "{colors.paper-white}"
  article-card:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.obsidian-ink}"
    rounded: "{rounded.card}"
    width: "560px"
    height: "134px"
  article-card-head-news:
    backgroundColor: "{colors.cobalt-wash}"
    textColor: "{colors.cobalt-accent}"
    padding: "8px 18px"
  article-card-head-question:
    backgroundColor: "{colors.terracotta-wash}"
    textColor: "{colors.terracotta-signal}"
    padding: "8px 18px"
  article-card-head-expanded:
    backgroundColor: "{colors.slate-indigo}"
    textColor: "{colors.chrome-ink}"
    padding: "8px 18px"
  summary-slip:
    backgroundColor: "{colors.archival-vellum}"
    textColor: "{colors.obsidian-ink}"
    rounded: "{rounded.card}"
    padding: "10px 14px"
    width: "330px"
    height: "134px"
  tag-chip:
    backgroundColor: "{colors.cool-fog}"
    textColor: "{colors.graphite-body}"
    rounded: "{rounded.xs}"
    padding: "2px 8px"
  puzzle-plate:
    backgroundColor: "{colors.archival-vellum}"
    textColor: "{colors.slate-indigo}"
    rounded: "50%"
  inspector-drawer:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.obsidian-ink}"
    width: "420px"
  mobile-command-trigger:
    backgroundColor: "{colors.slate-indigo}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.fab}"
    width: "54px"
    height: "54px"
---

# Design System: Knowledge Network Whiteboard

## Overview

**Creative North Star: "The Mineral Scientific Monograph"**

Knowledge Network Whiteboard treats an infinite spatial canvas as a calibrated archival drafting board rather than a playful sticky-note wall. A cool architectural drafting-slate ground ruled on a 32px coordinate grid holds pure-white reading sheets, archival summary slips, an engraved vertical date spine, and a circular mineral-pigment knowledge atlas. Above this light workspace floats a single high-contrast deep slate-indigo command bar that anchors navigation and live zoom telemetry without competing against the reading cards below.

The visual language deliberately rejects pastel-gradient sticky-note cards, decorative frosted-glass panels, low-contrast pale cards that dissolve into the canvas ground, and rainbow saturation. Color is strictly informational: cobalt identifies daily news briefings, active navigation, and semantic links; terracotta signals technical inquiry notes and the newest date block; eight muted mineral pigments unify domain circles in the left atlas with domain-tinted term chips across the timeline.

**Key Characteristics:**
- **Drafting-Slate Ground & Pure-White Sheets:** A cool gridded drafting canvas (`#E6E9EF` with `32px` rules) guarantees crisp figure-ground separation for `#FFFFFF` article sheets and `#F8F9FB` archival summary slips.
- **Committed Dark-Chrome Shell:** Deep slate-indigo (`#162032`) unifies the floating command bar, expanded article headers, slide-out inspector header, code blocks, and mobile menu trigger.
- **Mineral Pigment Information Coding:** Eight high-contrast mineral hues (cobalt, malachite, terracotta, amethyst, ochre, garnet, cerulean, moss) tie circle-packed atlas domains directly to summary tag chips.
- **Bilingual Editorial & Tabular Precision:** Self-hosted `Bricolage Grotesque` and `JetBrains Mono` pair with crisp system CJK sans fallbacks, locking every date, article count, zoom percentage, and attention score to tabular numerals.

## Colors

A disciplined light-ground / dark-chrome monograph palette anchored in architectural slate neutrals and eight legible mineral pigments, each engineered to hold strong text contrast against pure white.

### Primary
- **Cobalt Accent** (`#2347C5`): Primary interactive and semantic color — active command-bar pill fill, news-entry dot, `[[wikilink]]` underlines, semantic relation edges on the puzzle, expanded card borders, focus outlines, and domain pigment slot 1.
- **Cobalt Deep** (`#1A37A1`): Darker cobalt register reserved for high-emphasis hover and dark-cobalt contrast pairings.
- **Cobalt Wash** (`#E7EEFC`): Soft cool tint for collapsed news article header strips, wikilink hover backgrounds, default Obsidian callouts, and drawer attention badges.
- **Cobalt Hairline** (`#BDD0F6`): `1px` border rule pairing with Cobalt Wash on news headers, badges, and callouts.
- **Slate Indigo** (`#162032`): Committed dark-chrome surface for the floating command bar, expanded article header strip, slide-out inspector drawer header, Markdown `<pre>` code blocks, puzzle root title, and mobile command trigger/menu.
- **Slate Indigo Hover** (`#22314A`): Elevated dark-chrome fill for hovered hairline ghost buttons and zoom icon buttons inside the command bar.

### Secondary
- **Terracotta Signal** (`#B84222`): Editorial signal color distinguishing technical inquiry (`question`) entries, the latest timeline date dot, and mineral domain pigment slot 3.
- **Terracotta Wash** (`#FAECE7`): Warm tinted header strip for collapsed question cards and the latest date block's entry-count badge.
- **Terracotta Hairline** (`#E8C2B4`): `1px` border rule separating terracotta header strips and latest-date badges from adjacent white or slate surfaces.

### Tertiary
- **Malachite Teal** (`#1F665E`): Mineral domain pigment slot 2 for atlas nodes, domain rings, and matched tag-chip themes (`#E4F2EF` fill / `#B5DDD5` border / `#144E47` ink).
- **Amethyst Slate** (`#68498E`): Mineral domain pigment slot 4 and inline `#hashtag` text color in expanded Markdown (`#EFEBF7` / `#D2C4E8` / `#4E346E` tag theme).
- **Ochre Bronze** (`#8F6118`): Mineral domain pigment slot 5 (`#F7F0E1` / `#E3CFA8` / `#6E4910` tag theme).
- **Garnet Rose** (`#9B445A`): Mineral domain pigment slot 6 (`#F7EAEF` / `#E2BDCB` / `#7A3044` tag theme).
- **Cerulean Slate** (`#2E5F73`): Mineral domain pigment slot 7 (`#E6F0F4` / `#BCD7E2` / `#204959` tag theme).
- **Moss Viridian** (`#486B43`): Mineral domain pigment slot 8 (`#EBF2EA` / `#C3DAC0` / `#355230` tag theme).
- **Verdigris Wash** (`#E8F4EF`) & **Verdigris Ink** (`#165445`): Obsidian `[!tip]` callout surface and text (paired with `#B6DCCD` border).
- **Amber Wash** (`#FDF3E4`) & **Amber Ink** (`#7D4B10`): Obsidian `[!warning]` callout surface and text (paired with `#E8CCA0` border).

### Neutral
- **Drafting Slate** (`#E6E9EF`): Infinite viewport background layered beneath a `32px × 32px` hairline drafting grid (`rgba(22, 32, 50, 0.058)`).
- **Paper White** (`#FFFFFF`): Pure-white ground for article reading sheets, the inspector drawer body, status banners, and hovered/selected summary slips.
- **Archival Vellum** (`#F8F9FB`): Subtle off-white resting fill for left-side summary slips, the puzzle's outer circular plate, and drawer term explanation boxes.
- **Cool Fog** (`#EEF1F6`): Neutral surface tint for unclassified tag chips, inline `<code>` spans, and Markdown table header cells.
- **Obsidian Ink** (`#0F172A`): High-contrast primary ink for article titles, date stamps, summary headings, and drawer item titles.
- **Graphite Body** (`#263244`): Slightly softened dark slate-ink for sustained long-form Obsidian Markdown reading and drawer explanations.
- **Slate Muted** (`#526073`): Secondary metadata ink for summary excerpts, entry-type captions, term counts, and drawer section headers.
- **Chrome Ink** (`#F5F7FA`): Primary foreground text on `#162032` dark-chrome surfaces.
- **Chrome Text** (`#D6DFEC`): Resting ink for ghost navigation buttons, zoom icons, and mobile menu options on `#162032`.
- **Chrome Muted** (`#A6B5CA`): Secondary tabular telemetry ink for toolbar entry/term counts and drawer subtitles on `#162032`.
- **Focus Ice** (`#93B4FF`): High-contrast keyboard `:focus-visible` outline and brand-mark stroke on `#162032` dark chrome.
- **Rule Line** (`#CDD4DF`): Standard `1px` border color for summary slips, Markdown tables, drawer edges, and structural hairlines.
- **Rule Strong** (`#AEB8C7`): Emphasized border color for hovered summary slips, status banners, and dashed empty-state notes.

### Named Rules
**The High-Contrast Reading Sheet Rule.** Every interactive card on the drafting-slate canvas (`#E6E9EF`) must sit on pure Paper White (`#FFFFFF`) or Archival Vellum (`#F8F9FB`) with a crisp `1px` structural border (`#C5CDD9` on article sheets, `#CDD4DF` on summary slips) and a distinctly tinted type-coded header strip (`#E7EEFC` for news, `#FAECE7` for questions, `#162032` when expanded); cards never blend into the canvas ground.

**The Mineral Domain Unification Rule.** Every top-level knowledge domain deterministically hashes into the 8-pigment mineral palette (`#2347C5`, `#1F665E`, `#B84222`, `#68498E`, `#8F6118`, `#9B445A`, `#2E5F73`, `#486B43`), driving both the circle-packing atlas nodes/rings and the soft tinted `.tag` chips on summary slips so spatial color memory transfers instantaneously between the left atlas and the timeline.

**The Dark-Chrome / Light-Ground Polarity Rule.** Reserve deep Slate Indigo (`#162032`) exclusively for workspace control chrome, active focus headers (expanded article bar and slide-out inspector header), and code blocks; keep all reading surfaces light so long-form bilingual Markdown stays effortless under daytime ambient light.

## Typography

**Display Font:** `Bricolage Grotesque` (self-hosted Latin & Latin-Ext variable WOFF2 in `public/fonts/`, weights `500–700`, `font-display: swap`) with Simplified Chinese fallbacks (`PingFang SC`, `Noto Sans SC`, `Hiragino Sans GB`, `Microsoft YaHei`, `sans-serif`). Gives technical English acronyms and headings subtle architectural character while CJK glyphs render cleanly through native sans metrics.

**Body Font:** `PingFang SC`, `Noto Sans SC`, `Hiragino Sans GB`, `Microsoft YaHei`, `-apple-system`, `BlinkMacSystemFont`, `sans-serif`. Optimized for crisp Simplified Chinese and mixed bilingual technical prose at sustained reading lengths.

**Label & Mono Font:** `JetBrains Mono` (self-hosted Latin & Latin-Ext variable WOFF2 in `public/fonts/`, weights `400–700`, `font-display: swap`), falling back to `Cascadia Mono`, `SFMono-Regular`, `Consolas`, `monospace`. Used strictly for dates, tabular counters, zoom readouts, frontmatter keys, and code — never as ornamental "tech" body styling.

### Hierarchy
- **Display** (`21px`, weight `700`, line-height `1.38`, tracking `-0.012em`, `Bricolage Grotesque` stack): Expanded article card titles; paired with a `12px` bottom padding and `#E5EAF1` divider above the Markdown body.
- **Mono Date** (`21px`, weight `700`, line-height `1.2`, tracking `-0.02em`, `JetBrains Mono`, `tabular-nums`): Timeline spine date stamps (`YYYY-MM-DD`) anchored beside each date node.
- **Headline** (`18.5px`, weight `700`, line-height `1.4`, tracking `-0.012em`, `Bricolage Grotesque` stack): Collapsed article card titles (2-line clamp), expanded Markdown `h2` headings, and the `19px` inspector drawer title.
- **Body** (`15px`, weight `400`, line-height `1.8`, max-width `72ch`, CJK sans stack): Expanded Obsidian Markdown paragraphs and lists in `#263244`, with `16px` `h3` and `14.5px` `h4` subheadings carrying generous top margins (`22px` / `18px` / `14px`) above tight bottom margins (`8px` / `6px` / `4px`).
- **Title** (`14px`–`14.5px`, weight `700`, line-height `1.4`): Summary slip titles (single-line ellipsis when collapsed), inspector drawer list titles, and the `14.5px` command bar brand title (`Bricolage Grotesque` stack).
- **Label** (`11px`–`13px`, weight `500–700`, line-height `1.4`, tracking `0.01em`): Command bar buttons (`13px`), type pills (`12px`), summary excerpts (`12px`, 2-line clamp), and domain-tinted tag chips (`11px`).
- **Mono Readout** (`11.5px`–`12.8px`, weight `600`, `JetBrains Mono`, `tabular-nums`): Command bar stats (`17 篇 · 67 词`), zoom percentage (`80%`), flush right-aligned card date metadata, date-count badges, rank indices (`01`), attention badges (`×4`), and `12.8px` inline/block code.

### Named Rules
**The Tabular Measurement Rule.** Every numeric counter, date stamp, zoom percentage, rank number, and attention count across the whiteboard must render in `JetBrains Mono` with `font-variant-numeric: tabular-nums` so numbers align cleanly down vertical columns and never jitter during interactive zoom.

## Layout

The application occupies a locked full-viewport infinite canvas (`#viewport`, `position: fixed; inset: 0; overflow: hidden`) transforming a single `#world` container via `translate3d(x, y, 0) scale(k)` (zoom clamped `0.12` to `2.4`, tap-vs-drag threshold `6px`). All spatial coordinates are anchored to the vertical timeline axis at `AXIS_X = -32px`:

- **Drafting Grid:** Fixed `32px × 32px` subtle coordinate grid (`rgba(22, 32, 50, 0.058)`) behind all canvas objects.
- **Far-Left Knowledge Atlas:** Circular SVG puzzle (`#puzzle`) positioned left of the summary grid with a `120px` breathing margin beyond the widest summary row (`pcx = AXIS_X - 28 - per * (330 + 28) - R - 120`).
- **Left-of-Axis Summary Slips:** Multi-column archival slips (`330px` wide) flowing leftward from the axis with `28px` gutters, mirroring the row and column indices of their paired articles.
- **Center Timeline Spine:** `2px` vertical rule transitioning from Cobalt Accent (`#2347C5`) through `#9BA5B4` to a faint tail, capped with a downward SVG chevron and punctuated by `16px` date rings every date block (`74px` vertical separation between date blocks, `64px` offset from date label to first card row).
- **Right-of-Axis Article Sheets:** Multi-column reading cards (`560px` wide, `4` per row on desktop; `440px` wide, `2` per row on mobile) separated by `28px` gutters. Collapsed height is `134px`; expanding an article opens that row to `760px` while sibling rows shift smoothly without re-mounting DOM nodes.
- **Floating Chrome & Drawer Geometry:** The centered `#toolbar` floats `14px` from the top edge (`z-index: 20`). On desktop (`min-width: 769px`), opening the `min(420px, 92vw)` slide-out inspector drawer (`z-index: 30`) automatically recenters `#toolbar` over the remaining unobstructed canvas (`left: calc((100vw - min(420px, 92vw)) / 2)`).
- **Breakpoints:** Single responsive threshold at `768px` (`<=768px` mobile: hides `#toolbar`, shows `#ball` trigger and `#ballmenu`, narrows article cards to `440px` and `2` columns per row, adjusts initial timeline camera to `k = 0.68`; `>=769px` desktop: shows `#toolbar`, `560px` cards at `4` columns per row, initial timeline camera `k = 0.8`).

## Elevation & Depth

Depth is communicated through crisp `1px` borders backed by multi-layered slate-ink ambient shadows (`rgba(15, 23, 42, …)`). Pure black shadows, hard offset neobrutalist shadows, and zero-offset colored neon halos are absent across the system.

**Shadow Vocabulary:**
- **Card Rest (`--shadow-card`):** `0 4px 16px rgba(15, 23, 42, 0.08), 0 1px 3px rgba(15, 23, 42, 0.05)` — Applied to resting article sheets, archival summary slips, and floating status banners to lift them cleanly off the `#E6E9EF` drafting ground.
- **Selected Summary:** `0 12px 30px rgba(35, 71, 197, 0.16), 0 2px 6px rgba(22, 32, 50, 0.06)` — Applied to `.summary.selected` paired with a `#2347C5` border to visually tether an expanded article to its left-side archival slip.
- **Card Expanded (`--shadow-card-exp`):** `0 20px 44px rgba(15, 23, 42, 0.16), 0 4px 12px rgba(15, 23, 42, 0.08)` — Applied to `.card.expanded` (`z-index: 4`) so the active reading sheet rises unmistakably above neighboring collapsed cards.
- **Command Shell (`--shadow-shell`):** `0 14px 36px rgba(15, 23, 42, 0.26), 0 2px 8px rgba(15, 23, 42, 0.14)` — Applied to the floating `#toolbar`, mobile `#ball` trigger, and `#ballmenu` popover.
- **Inspector Drawer:** `-14px 0 40px rgba(15, 23, 42, 0.18)` — Directional left-cast shadow anchoring the full-height `#panel` drawer over the canvas.

### Named Rules
**The Ink-Tinted Lift Rule.** Every drop shadow is compounded from two ink-tinted layers (`rgba(15, 23, 42, …)` — a soft ambient spread plus a tight contact shadow) and increases in vertical offset and blur strictly in proportion to interaction hierarchy: resting card → selected slip → expanded sheet → floating chrome.

## Shapes

The monograph uses a disciplined, restrained corner-radius ladder for rectilinear paper and chrome containers while reserving true circles (`50%`) exclusively for data visualization and semantic status points:

- **Micro Chips & Badges (`4px`):** Tag chips (`.tag`), date-count badges, external source links (`.src-link`), attention badges (`.att-badge`), and inline `<code>`.
- **Interactive Controls (`6px`, `--radius-sm`):** Toolbar navigation buttons, zoom icon buttons, drawer close button, and status-banner retry buttons.
- **Inner Reading Blocks (`8px`):** Obsidian callouts, blockquotes, dark `<pre>` code blocks, drawer explanation cards, drawer list rows, and mobile menu items.
- **Primary Containers (`10px`, `--radius-card`):** Article cards, archival summary slips, skeleton placeholders, and the floating desktop command bar.
- **Mobile Popover & Trigger (`12px` / `14px`):** Mobile menu container (`#ballmenu`, `12px`) and mobile floating command trigger (`#ball`, `54px × 54px` rounded square with `14px` radius).
- **Circular Data Forms (`50%`):** Timeline date rings (`16px` with `3px` stroke), entry-type dots (`7px`), and all hierarchical circle-packing nodes and domain plates in `#puzzle`.
- **Browser Chrome Polish:** Thin `6px` rounded (`999px`) scrollbars tinted `#B9C4D4`, palette-matched text selection (`rgba(35, 71, 197, 0.18)`), `3px` link underline offsets, and `2px` focus-visible outlines (`#2347C5` on light surfaces, `#93B4FF` on dark chrome).

### Named Rules
**The Circle-Means-Data Rule.** Keep all text cards, toolbars, buttons, and chips strictly rectilinear (`4px`–`14px` radii) with full `1px` borders — never one-sided accent bars or pill-shaped cards — so circular geometry (`50%`) immediately signals semantic data (timeline nodes, type indicators, and circle-packed knowledge domains).

## Components

### Floating Slate-Indigo Command Bar (`#toolbar`)
The single dark-chrome instrument bar floating above the canvas, unifying brand identity, camera presets, live dataset counts, and zoom controls.
- **Anatomy & Shape:** `10px` radius container in Slate Indigo (`#162032`) with `1px solid rgba(255, 255, 255, 0.12)` border, `6px 8px 6px 14px` padding, `4px` item gap, and `--shadow-shell`. Houses a `20px × 20px` cobalt-tinted SVG brand mark, hairline ghost nav buttons (`6px` radius, `6px 12px` padding, `14px` inline SVG icons), `1px × 22px` vertical dividers, tabular stats readout, and `28px × 28px` zoom icon buttons flanking a clickable `44px`-min-width zoom readout.
- **States:** Resting ghost button (`transparent` fill, `rgba(255, 255, 255, 0.12)` border, `#D6DFEC` text); Hover (`#22314A` fill, `rgba(255, 255, 255, 0.22)` border, `#FFFFFF` text); Active (`#2347C5` solid cobalt pill, `#4468E0` border, `#FFFFFF` `600`-weight text, `aria-current="true"`); Focus-visible (`2px solid #93B4FF`, `2px` offset).

### High-Contrast Type-Coded Article Cards (`.card`)
Crisp pure-white reading sheets anchored right of the timeline axis, collapsed to a scannable title card by default and expanding into a focused Obsidian Markdown reader.
- **Anatomy & Shape:** `10px` radius, `#FFFFFF` fill, `1px solid #C5CDD9` border, `--shadow-card`, `560px` desktop (`440px` mobile) width. Top `.card-head` strip (`8px 18px` padding) separates left type pill (`7px` dot + `新闻`/`问题`) from flush right-aligned tabular metadata (date + optional external `来源` link + rotating `14px` chevron). Main area holds a `18.5px` display title (`12px 20px 14px` padding, 2-line clamp when collapsed).
- **Type Coding & States:**
  - *News resting:* `#E7EEFC` header fill, `#BDD0F6` divider, `#1B3FA8` header ink, `#2347C5` type dot.
  - *Question resting:* `#FAECE7` header fill, `#E8C2B4` divider, `#963218` header ink, `#B84222` type dot.
  - *Hover:* Outer border darkens to `#98A5B8`; title shifts to `#2347C5`.
  - *Expanded (`.card.expanded`, `760px` height):* Header switches to `#162032` with `#F5F7FA` text (luminous `#7DA4FF` / `#F08A6C` type dots), outer border locks to `#2347C5`, shadow upgrades to `--shadow-card-exp`, chevron rotates `180deg`, title scales to `21px` with a bottom divider, and scrollable `72ch` Markdown body opens with full support for frontmatter property tables, `[!tip]` / `[!warning]` / default callouts, dark code blocks, `<mark>` highlights, `#hashtags`, and clickable `[[wikilinks]]`.

### Archival Summary Slips & Domain-Tinted Tags (`.summary`, `.tag`)
Compact left-of-axis index cards pairing a quick editorial synopsis with domain-colored concept chips that jump directly into the inspector drawer.
- **Anatomy & Shape:** `330px` wide, `10px` radius, Archival Vellum (`#F8F9FB`) fill, `1px solid #CDD4DF` border, `10px 14px` padding, `--shadow-card`. Contains a top metadata row (`7px` type dot + label on left, flush-right tabular term count), single-line `14px` bold title, 2-line `12px` muted excerpt, and a bottom row of `4px`-radius `.tag` chips (`2px 8px` padding, `11px` weight `500`) tinted by each term's mineral domain palette, overflowing cleanly into a tabular `+N` `.tag.more` pill.
- **States:** Hover elevates surface to `#FFFFFF` and border to `#AEB8C7`; Selected/Expanded (`.summary.selected.expanded`) locks to `#FFFFFF` with `#2347C5` border, blue-tinted selection shadow, unwrapped title/summary, and all term chips visible below a `#E5EAF1` divider. Tag hover shifts to `#E7EEFC` / `#BDD0F6` / `#2347C5`.

### Hierarchical Circle-Packing Knowledge Puzzle (`#puzzle`)
An archival scientific atlas rendered in inline SVG to the far left of the timeline, where circle area encodes concept attention count and chords reveal co-occurrence and semantic relations.
- **Anatomy & Shape:** Outer Archival Vellum (`#F8F9FB`) root plate with a solid `2px #BCC5D3` rim and an inset `1px #D5DCE7` dashed calibration ring (`6 6`). Nested domain circles use `8%` (depth 1) and `12%` (depth 2+) mineral pigment fills with `55%` opacity strokes. Term leaves (`radius = 26 + sqrt(attention_count) * 17`) render in solid mineral pigments with `2.2px #F8F9FB` knockout strokes and centered white (`#FFFFFF`) auto-wrapped labels. Co-occurrence lines render dashed in `#64748B`; explicit semantic relations render solid `1.6px` in `#2347C5`.
- **States:** Hovering a domain increases fill opacity to `0.20`; hovering a term node applies `brightness(1.09)` and `stroke-width: 3` while dimming unrelated edges to `0.10` opacity and illuminating connected edges to `0.95`. Clicking any domain ring or term node opens the Inspector Drawer.

### Slide-out Inspector Drawer (`#panel`)
A focused right-hand dossier displaying term definitions, semantic relations, co-occurrences, domain overviews, and the attention ranking (`关注榜`) without unmounting the canvas.
- **Anatomy & Shape:** Fixed full-height panel (`width: min(420px, 92vw)`), `#FFFFFF` body, `1px solid #CDD4DF` left border, `-14px 0 40px rgba(15, 23, 42, 0.18)` cast shadow, sliding in via `240ms cubic-bezier(0.22, 1, 0.36, 1)`. Anchored by a `#162032` dark-chrome header (`16px 18px` padding) with a `19px` display title, tabular `#A6B5CA` subtitle, and `32px × 32px` ghost close button. Scrollable body (`18px 20px 26px`) organizes an Archival Vellum explanation box, `12.5px` section headers with flush-right tabular counts, and interactive `.art` list items (`8px` radius, `#F1F4F9` hover) with `#2347C5` tabular rank numbers and `#E7EEFC` attention badges.
- **States:** Closed (`translateX(104%)`), Open (`transform: none`, triggers desktop toolbar recentering), Empty state (`1px dashed #AEB8C7` Archival Vellum notice), Escape-key dismissal.

### Mobile Floating Command Trigger & Menu (`#ball`, `#ballmenu`)
A compact thumb-reachable dark-chrome replacement for `#toolbar` on viewports `<=768px`.
- **Anatomy & Shape:** Fixed bottom-right (`right: 18px; bottom: 24px`) `54px × 54px` rounded-square trigger (`14px` radius, legacy `#ball` selector) in `#162032` with `1px solid rgba(255, 255, 255, 0.12)` border, `--shadow-shell`, and a `22px` inline SVG menu glyph. Tapping opens `#ballmenu` (`bottom: 88px`, `12px` radius, `min-width: 168px`, `6px` padding) with `8px`-radius nav buttons (`10px 12px` padding, `14px` text) and a bottom zoom bar.
- **States:** Active/Hover menu items fill with Cobalt Accent (`#2347C5`) and `#FFFFFF` text; Focus-visible uses `2px solid #93B4FF`.

### Loading & Feedback Primitives (`#status-banner`, `.skeleton-card`)
Shimmering white placeholder cards (`10px` radius, `#E2E7F0` → `#F3F6FA` `1.4s` sweep, disabled under `prefers-reduced-motion`) appear during initial data fetch; fetch failures surface a centered `#FFFFFF` status banner (`8px` radius, `#AEB8C7` border, `--shadow-card`) with a solid `#2347C5` retry button.

## Do's and Don'ts

### Do:
- **Do** keep article sheets on pure Paper White (`#FFFFFF`) and summary slips on Archival Vellum (`#F8F9FB`) with `1px` structural borders so every card maintains clear figure-ground contrast against the `#E6E9EF` drafting-slate canvas.
- **Do** differentiate entry types using the tinted full-width `.card-head` strip (`#E7EEFC` for `news`, `#FAECE7` for `question`, `#162032` when expanded) paired with the `7px` circular type dot.
- **Do** route every top-level knowledge domain through the 8-color mineral pigment palette (`#2347C5`, `#1F665E`, `#B84222`, `#68498E`, `#8F6118`, `#9B445A`, `#2E5F73`, `#486B43`) so puzzle circles and summary `.tag` chips remain visually synchronized.
- **Do** render all dates, zoom percentages, counts, rank numbers, and attention badges in `JetBrains Mono` with `font-variant-numeric: tabular-nums`.
- **Do** constrain expanded Markdown reading copy to `max-width: 72ch` at `15px` / `1.8` line-height and honor `@media (prefers-reduced-motion: reduce)` on camera, drawer, and shimmer transitions.
- **Do** author all UI icons as crisp inline SVGs in consistent `1.6`–`2.0` stroke weights rather than shipping emoji or Unicode glyph stand-ins.

### Don't:
- **Don't** place pastel-gradient backgrounds, decorative glassmorphism (`backdrop-filter`), or gradient text fills on cards, drawers, or navigation chrome.
- **Don't** use one-sided colored accent bars (`border-left` / `border-top` stripes) on rounded cards or callouts; encode entry type and callout semantics via full tinted headers or complete `1px` borders instead.
- **Don't** apply hard offset shadows (`4px 4px 0`) or zero-offset colored neon glows; stay within the ink-tinted multi-layer ambient shadow vocabulary (`rgba(15, 23, 42, …)`).
- **Don't** introduce eyebrow kickers above card titles or drawer headings; keep metadata in the dedicated `.card-head` strip, `.sum-top` row, or `.panel-sub` subtitle.
- **Don't** use low-contrast gray text (`<4.5:1`) on `#FFFFFF` or `#F8F9FB` reading surfaces, or switch the workspace ground to dark mode for reading sheets.
- **Don't** use circular pill shapes for text cards or action buttons; reserve `50%` circles exclusively for timeline date rings, `7px` status dots, and the knowledge atlas.
