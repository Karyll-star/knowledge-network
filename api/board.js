import { db } from "./_db.js";
export default async function handler(req, res) {
  if (!db()) return res.status(503).json({ error: "database not configured; frontend uses static snapshot" });
}
