// Vercel database adapter placeholder.
// Set DATABASE_URL (Neon/Supabase Postgres) in Vercel env vars, create the
// tables from schema.sql (SQLite syntax is close; change AUTOINCREMENT ->
// GENERATED ALWAYS AS IDENTITY), then implement query() with your driver,
// e.g. @neondatabase/serverless. Until then the API returns 503 and the
// frontend falls back to the static snapshot data/board.json.
export function db() {
  if (!process.env.DATABASE_URL) return null;
  throw new Error("DATABASE_URL set but no Postgres driver wired yet — see api/_db.js");
}
