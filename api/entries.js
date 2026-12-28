import { db } from "./_db.js";
// POST /api/entries — same contract as functions/api/entries.js (Cloudflare):
// Authorization: Bearer $ADMIN_TOKEN, body {date,type,title,summary,detail_md,source_url,terms[]}
// On insert: mentioned terms attention_count+1, pairwise cooccurrence+1 (see functions/api/_lib.js).
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "method not allowed" });
  if (!process.env.ADMIN_TOKEN) return res.status(503).json({ error: "ADMIN_TOKEN not configured" });
  if (req.headers.authorization !== `Bearer ${process.env.ADMIN_TOKEN}`)
    return res.status(401).json({ error: "unauthorized" });
  if (!db()) return res.status(503).json({ error: "database not configured" });
}
