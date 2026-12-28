# 知识网络白板（Knowledge Network Whiteboard）

无限白板形式的个人知识网络：每日 AI 早晚报与技术问题按时间轴向下生长，
左侧概要、右侧文章（默认只显示标题，点击展开阅读），最左侧是层级圆打包的
知识拼图——名词圆大小随关注次数（`attention_count`）生长，虚线为文章共现、
实线为语义关系，点击气泡列出全部对应文章。

纯静态前端（原生 JS/CSS，无构建步骤）+ 可选的 Serverless API 与数据库。
没有后端时前端自动回退到 `data/board.json` 静态快照，可直接托管在
GitHub Pages 等任意静态空间。

## 仓库结构

```
public/index.html        前端单页应用（画布/拼图/时间轴/卡片/Markdown 渲染）
public/data/board.json   静态快照（前端回退数据源）
data/board.json          静态快照源文件
functions/api/           Cloudflare Pages Functions（D1）
api/                     Vercel Functions 等价实现
schema.sql               D1/SQLite 数据库 schema
wrangler.toml            Cloudflare 部署模板
vercel.json              Vercel 部署配置
scripts/export-board.mjs 刷新静态快照
scripts/seed-d1.mjs      由快照生成 D1 种子 SQL
```

## 本地运行

```bash
python3 -m http.server 8000 --directory public
# 打开 http://localhost:8000 （走静态快照）
```

带 API 本地调试（Cloudflare）：

```bash
npx wrangler pages dev public --d1 DB
```

## 部署到 Cloudflare（推荐）

1. 创建 D1 数据库，把返回的 `database_id` 填入 `wrangler.toml`：
   ```bash
   npx wrangler d1 create knowledge-network
   ```
2. 建表并导入现有数据：
   ```bash
   npx wrangler d1 execute knowledge-network --file=schema.sql --remote
   node scripts/seed-d1.mjs > seed.sql
   npx wrangler d1 execute knowledge-network --file=seed.sql --remote
   ```
3. 设置写入令牌（secret，不要写进仓库）：
   ```bash
   npx wrangler pages secret put ADMIN_TOKEN
   ```
4. 部署（或在 Cloudflare 控制台连接 GitHub 仓库，构建输出目录填 `public`，
   并绑定 D1 数据库到变量名 `DB`）：
   ```bash
   npx wrangler pages deploy public --project-name knowledge-network
   ```

## 部署到 Vercel

1. 在 Vercel 导入 GitHub 仓库，Output Directory 已由 `vercel.json` 指定为 `public`。
2. 准备 Postgres（Neon/Supabase），按 `schema.sql` 建表
   （`AUTOINCREMENT` 改为 `GENERATED ALWAYS AS IDENTITY`）。
3. 环境变量：`ADMIN_TOKEN`、`DATABASE_URL`。
4. `api/_db.js` 是数据库适配占位：接上 Postgres 驱动后即可用；
   未接通前 API 返回 503，前端自动回退静态快照，站点照常可读。

## API 文档

| 方法 | 路径 | 鉴权 | 说明 |
|---|---|---|---|
| GET | `/api/board` | 无 | 全部 entries + terms（含 attention_count、relations、cooccurrences、entry_ids） |
| GET | `/api/terms` | 无 | 仅 terms |
| POST | `/api/entries` | `Authorization: Bearer $ADMIN_TOKEN` | 新增文章，自动维护关注次数与共现 |

`POST /api/entries` 请求体：

```json
{
  "date": "2026-12-28",
  "type": "news | question",
  "title": "标题",
  "summary": "一句话概要",
  "detail_md": "Obsidian Markdown 全文，技术名词用 [[双链]]",
  "source_url": "https://…",
  "terms": [{ "name": "JEPA", "domain": "世界模型/JEPA", "explanation": "一句话解释" }]
}
```

自动维护规则（与原白板一致）：

- 文章提到的名词（`terms` 列表或正文 `[[双链]]` 命中已有名词，单篇去重）
  `attention_count +1` 并更新 `last_attention_at`；新名词自动创建。
- 同一篇文章中两两名词共现 `count +1`（单篇去重）。

## 环境变量

| 变量 | 用途 |
|---|---|
| `ADMIN_TOKEN` | 写入接口口令（Cloudflare secret / Vercel env） |
| `DATABASE_URL` | 仅 Vercel：Postgres 连接串 |
| `DB`（binding） | 仅 Cloudflare：D1 数据库绑定，见 `wrangler.toml` |
| `OBSIDIAN_GITHUB_REPO` | 可选：接收实时同步事件的 Obsidian GitHub 仓库（如 `Karyll-star/obsidian-my`） |
| `OBSIDIAN_GITHUB_TOKEN` | 可选（Cloudflare secret）：仅授权目标 Obsidian 仓库 `Contents: Read and write` 的 Fine-grained PAT，`POST /api/entries` 成功后异步发送 `repository_dispatch`（`knowledge-network-updated`）触发同步 |

## 同步到 Obsidian GitHub 仓库

- **快照推送自动触发（`deploy.yml`）**：在 `Karyll-star/knowledge-network` 仓库 `Settings -> Secrets and variables -> Actions -> Secrets` 添加 `OBSIDIAN_GITHUB_TOKEN`（仅授权 `Karyll-star/obsidian-my` 的 `Contents: Read and write`），每次推送 `data/board.json` 完成部署后会自动发送 `repository_dispatch`（`knowledge-network-updated`）。
- **API 写入自动触发（Worker）**：在 Cloudflare Worker 同时设置 `OBSIDIAN_GITHUB_REPO` 与 secret `OBSIDIAN_GITHUB_TOKEN` 后，每次 `POST /api/entries` 写入成功也会异步触发同一事件。
- 手动本地导出：
  ```bash
  node scripts/export-obsidian.mjs --source data/board.json --out "AI+/mind"
  ```

## 刷新静态快照

```bash
# 从导出的 get_board JSON 刷新
node scripts/export-board.mjs board-export.json
# 或从已部署站点拉取
node scripts/export-board.mjs https://your-site.example/api/board
```

会同时更新 `data/board.json` 与 `public/data/board.json`，提交后静态托管即更新。

## 部署状态（2026-12-28）

- 线上网址：https://knowledge-network.karyllddx.workers.dev （Cloudflare Worker 单文件部署，前端内嵌，`/api/*` 同契约）
- D1 数据库：`knowledge-network`，id `5eedfd68-198e-45ed-b3ad-e0268a95a6c7`，binding 名 `DB`
- 写入鉴权：`ADMIN_TOKEN` 为 Worker secret，值存本地 `.admin-token`（已 gitignore，不进仓库）
- 更新方式：重跑部署 helper `~/workspace/custom-connectors/custom.cloudflare/bin/deploy_knowledge_network.py`（幂等：复用 D1、重建表、按 `data/board.json` 全量重灌种子、重新上传 Worker）。注意全量重灌会覆盖 D1 中经 API 新增的数据，同步前先确保 `data/board.json` 是最新快照。
- 日常新增走 `POST /api/entries`（Bearer ADMIN_TOKEN），attention_count 与共现自动维护。
