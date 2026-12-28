import { addEntry, json, requireAdmin } from "./_lib.js";
export const onRequestPost = async ({ request, env, waitUntil }) => {
  const denied = requireAdmin(request, env);
  if (denied) return denied;
  let body; try { body = await request.json(); } catch { return json({ error: "invalid JSON" }, 400); }
  return addEntry(env.DB, body, { env, waitUntil });
};
